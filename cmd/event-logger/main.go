/*
	the goal of this server is to expose an /api/events endpoint,
	validate the incoming JSON, write it asynchronously to Kafka and Grafana.

	Future plans:
	Application event → Kafka: the event payload, for future app or analytics processing. 	using the segmentio/kafka-go because of its simple (Idiomatic Go API (Reader/Writer))
	Telemetry logs and HTTP traces → Grafana
	-------------------------------------------------
	Browser → POST /events → validate and queue event
                         ↓
                  consumeEvent
                   ↙        ↘
            publish event   write slog record or trace
             to Kafka       → otel-collector → Grafana
	-------------------------------------------------
*/

package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"strings"
	"time"

	"go.opentelemetry.io/contrib/bridges/otelslog"
	"go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"
	otelLog "go.opentelemetry.io/otel/sdk/log"
	"go.opentelemetry.io/otel/sdk/resource"
	otelTrace "go.opentelemetry.io/otel/sdk/trace"
)

const (
	queueCapacity            = 16
	telemetryShutdownTimeout = 5 * time.Second
)

// Event is something that happened on the site.
// Name says what happened. Data is optional extra detail.
type Event struct {
	Name string `json:"name"`
	Data string `json:"data,omitempty"`
}

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run() error {
	shutdownTelemetry, err := setupOTel()
	if err != nil {
		return err
	}
	defer shutdownTelemetry()

	return serve()
}

func setupOTel() (func(), error) {
	ctx := context.Background()
	// Attach service metadata, such as OTEL_SERVICE_NAME.
	res, err := resource.New(ctx, resource.WithFromEnv(), resource.WithTelemetrySDK())
	if err != nil {
		return nil, fmt.Errorf("create telemetry resource: %w", err)
	}

	traceExporter, err := otlptracehttp.New(ctx)
	if err != nil {
		return nil, fmt.Errorf("create OTLP trace exporter: %w", err)
	}

	logExporter, err := otlploghttp.New(ctx)
	if err != nil {
		setupErr := fmt.Errorf("create OTLP log exporter: %w", err)
		shutdownCtx, cancel := context.WithTimeout(ctx, telemetryShutdownTimeout)
		defer cancel()
		if shutdownErr := traceExporter.Shutdown(shutdownCtx); shutdownErr != nil {
			setupErr = errors.Join(setupErr, fmt.Errorf("shut down OTLP trace exporter: %w", shutdownErr))
		}
		return nil, setupErr
	}

	// Creates the log provider tohandle otel logs. Sends them through logExporter in a Batch; res adds service metadata.
	loggerProvider := otelLog.NewLoggerProvider(
		otelLog.WithProcessor(otelLog.NewBatchProcessor(logExporter)),
		otelLog.WithResource(res),
	)
	// Creates the trace provider. Sends them through traceExporter in a Batch; res adds service metadata.
	tracerProvider := otelTrace.NewTracerProvider(
		otelTrace.WithBatcher(traceExporter),
		otelTrace.WithResource(res),
	)
	otel.SetTracerProvider(tracerProvider)

	// defines provider shutdown behavior using timeout, flush pending telemetry
	shutdown := func() {
		shutdownCtx, cancel := context.WithTimeout(context.Background(), telemetryShutdownTimeout)
		defer cancel()
		if err := tracerProvider.Shutdown(shutdownCtx); err != nil {
			slog.Error("shut down OpenTelemetry tracer", "error", err)
		}
		if err := loggerProvider.Shutdown(shutdownCtx); err != nil {
			slog.Error("shut down OpenTelemetry logger", "error", err)
		}
	}
	// This makes ordinary slog calls produce OpenTelemetry records.
	slog.SetDefault(slog.New(otelslog.NewHandler(
		"event-logger",
		otelslog.WithLoggerProvider(loggerProvider),
	)))
	return shutdown, nil
}

func serve() error {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8082"
	}

	// This channel is as a temporary in-memory buffer before publishing to Kafka.
	events := make(chan Event, queueCapacity)

	//Goroutine to publish queued events.
	go consumeEvent(events)

	// creates a span when a HTTP request arrives, runs handler, then finishes the span when the response is sent.
	server := &http.Server{
		Addr:              ":" + port,
		Handler:           otelhttp.NewHandler(allowSite(newMux(events)), "event-logger"),
		ReadHeaderTimeout: 5 * time.Second,
	}

	slog.Info("event server listening", "address", "http://localhost:"+port)
	err := server.ListenAndServe()
	if errors.Is(err, http.ErrServerClosed) {
		return nil
	}
	return err
}

// Reads events from the channel and logs them.
func consumeEvent(events <-chan Event) {
	for event := range events {
		slog.Info("Event:", "name:", event.Name, "data:", event.Data) // Replace this log with Kafka publishing.
	}
}

// Creates a router that contains different handlers for different endpoints (eg./events)
func newMux(events chan<- Event) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /events", newEventHandler(events))
	mux.HandleFunc("GET /", newDefaultHandler())
	return mux
}
func newDefaultHandler() http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("hello, you got here from a GET / request"))
	}
}

func clientIP(r *http.Request) string {
	if forwarded := r.Header.Get("X-Forwarded-For"); forwarded != "" {
		ip, _, _ := strings.Cut(forwarded, ",")
		return strings.TrimSpace(ip)
	}
	return r.RemoteAddr
}

func newEventHandler(events chan<- Event) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		slog.Info("Event request received", "client.ip:", clientIP(r))

		maximumSize := 4096
		r.Body = http.MaxBytesReader(w, r.Body, int64(maximumSize))

		var event Event
		if err := json.NewDecoder(r.Body).Decode(&event); err != nil {
			http.Error(w, "invalid event", http.StatusBadRequest)
			return
		}
		event.Name = strings.TrimSpace(event.Name)
		if event.Name == "" {
			http.Error(w, "event name is required", http.StatusBadRequest)
			return
		}

		select {
		//putting the event in the queue
		case events <- event:
			// TODO: Change this to wait for the worker's Kafka publish result before returning Accepted.
			w.WriteHeader(http.StatusAccepted)
		default:
			http.Error(w, "event queue is full", http.StatusServiceUnavailable)
		}
	}
}

// allowSite lets the Vite dev server post events from the browser.
func allowSite(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch origin := r.Header.Get("Origin"); origin {
		case "http://localhost:5173", "http://127.0.0.1:5173":
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Vary", "Origin")
			w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		}
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
