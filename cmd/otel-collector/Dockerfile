FROM otel/opentelemetry-collector-contrib:0.120.0 AS collector

FROM alpine:3.23

RUN apk add --no-cache ca-certificates curl
COPY --from=collector /otelcol-contrib /otelcol-contrib
COPY otel-collector-config.yaml /etc/otelcol-contrib/config.yaml

USER 10001:10001
ENTRYPOINT ["/otelcol-contrib"]
CMD ["--config=/etc/otelcol-contrib/config.yaml"]
