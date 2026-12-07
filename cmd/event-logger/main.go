/*
	the goal of this server is to expose an /api/events endpoint,
	validate the incoming JSON, write it asynchronously to Kafka.
	using the segmentio/kafka-go because of its simple (Idiomatic Go API (Reader/Writer))

	Future plans:
	Application event → Kafka: the event payload, for future app or analytics processing.
	Telemetry log → Grafana: a structured record that helps you observe the app.
	-------------------------------------------------
	Browser → POST /events → validate and queue event
                         ↓
                  consumeEvent
                   ↙        ↘
            publish event   write slog record
             to Kafka       → OTLP → Grafana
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
	"go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp"
	otelLog "go.opentelemetry.io/otel/sdk/log"
	"go.opentelemetry.io/otel/sdk/resource"
)

const queueCapacity = 16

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
	shutdownLogger, err := setupOTelLogging()
	if err != nil {
		return err
	}
	defer shutdownLogger()

	return serve()
}

func setupOTelLogging() (func(), error) {
	ctx := context.Background()
	// The exporter sends log records to the Collector
	exporter, err := otlploghttp.New(ctx)
	if err != nil {
		return nil, fmt.Errorf("create OTLP log exporter: %w", err)
	}
	// The resource adds service metadata, such as OTEL_SERVICE_NAME
	res, err := resource.New(ctx, resource.WithFromEnv(), resource.WithTelemetrySDK())
	if err != nil {
		return nil, fmt.Errorf("create telemetry resource: %w", err)
	}
	//The batch processor buffers records and sends them in batches.
	loggerProvider := otelLog.NewLoggerProvider(
		otelLog.WithProcessor(otelLog.NewBatchProcessor(exporter)),
		otelLog.WithResource(res),
	)
	// The deferred shutdown gives the provider a chance to flush buffered logs when the server exits
	shutdown := func() {
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		if err := loggerProvider.Shutdown(shutdownCtx); err != nil {
			slog.Error("shut down OpenTelemetry logger", "error", err)
		}
	}
	// The bridge makes ordinary slog calls produce OpenTelemetry records.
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

	events := make(chan Event, queueCapacity)
	go consumeEvent(events)

	server := &http.Server{
		Addr:              ":" + port,
		Handler:           allowSite(newMux(events)),
		ReadHeaderTimeout: 5 * time.Second,
	}

	slog.Info("event server listening", "address", "http://localhost:"+port)
	err := server.ListenAndServe()
	if errors.Is(err, http.ErrServerClosed) {
		return nil
	}
	return err
}

// consumeEvent handles events one at a time, in the order they were received.
func consumeEvent(events <-chan Event) {
	for event := range events {
		slog.Info("Event:", "name:", event.Name, "data:", event.Data)
	}
}

// newMux creates a router that contains different handlers for different endpoints (eg./events)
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

		r.Body = http.MaxBytesReader(w, r.Body, 4096)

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
