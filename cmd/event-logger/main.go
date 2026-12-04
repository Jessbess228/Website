/*
	AI-KEEP: the goal of this server is to expose an /api/events endpoint,
	validate the incoming JSON, write it asynchronously to Kafka.
	using the segmentio/kafka-go because of its simple (Idiomatic Go API (Reader/Writer))
*/

package main

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
)

const queueCapacity = 16

// Event is something that happened on the site.
// Name says what happened. Data is optional extra detail.
type Event struct {
	Name string `json:"name"`
	Data string `json:"data,omitempty"`
}

func main() {
	if err := serve(); err != nil {
		log.Fatal(err)
	}
}

func serve() error {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8082"
	}

	// The HTTP handler only publishes. listen is the only consumer.
	events := make(chan Event, queueCapacity)
	go listen(events)

	server := &http.Server{
		Addr:              ":" + port,
		Handler:           allowSite(newMux(events)),
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Printf("event server listening on http://localhost:%s", port)
	err := server.ListenAndServe()
	if errors.Is(err, http.ErrServerClosed) {
		return nil
	}
	return err
}

// listen handles events one at a time, in the order they were received.
func listen(events <-chan Event) {
	for event := range events {
		log.Printf("event %s %s", event.Name, event.Data)
	}
}

// newMux creates a router that contains different handlers for different endpoints (eg./events)
func newMux(events chan<- Event) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /events", newEventHandler(events))
	mux.HandleFunc("GET /", newDefaultHandler())
	// mux.HandleFunc("GET /events", newReadEventHandler())
	return mux
}

func newDefaultHandler() http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("hello"))
	}
}

func clientIP(r *http.Request) string {
	if forwarded := r.Header.Get("X-Forwarded-For"); forwarded != "" {
		ip, _, _ := strings.Cut(forwarded, ",")
		return strings.TrimSpace(ip)
	}
	return r.RemoteAddr
}

// TODO 1. add log generation for sync layout update and 3. configure this event handler
// to then direct run 2. slog loki which will send info to loki

func newEventHandler(events chan<- Event) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		log.Printf("EVENT: this event is coming from %v", clientIP(r))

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
