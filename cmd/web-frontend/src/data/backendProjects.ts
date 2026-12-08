export type BackendProject = {
  name: string
  description: string
}

export const backendProjects: BackendProject[] = [
  {
    name: 'Automated CI/CD',
    description:
      'I set up CI by adding a Test Suite that checks base functionality on PRs through GitHub Actions to prevent regression.\nI set up CD by setting GCP to serve a Docker image from the main branch of my repo, w/ auto redeploy when main is updated.',
  },
  {
    name: 'Microservices',
    description:
      'Each of my services are deployed separately and communicate via REST API either directly or through a nginx proxy.\n\nThe backends were migrated from Node/Python to Go\nTo do this without my services going down, I split the work into phases and I used controlled deployments in GCP to ensure traffic always went to the working version.',
  },
  {
    name: 'DevOps & Observability',
    description:
      'Built a Go HTTP event-ingestion service with JSON validation and asynchronous processing through a bounded in-memory queue.\n\nAdded OpenTelemetry tracing for incoming HTTP requests and structured Go logging, exporting telemetry through an OpenTelemetry Collector to Grafana Cloud.\n\nContainerized the application with a multi-stage Docker build and configured Docker Compose with a health-checked telemetry collector that runs in a sidecar.',
  },
]
