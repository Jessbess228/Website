export type BackendProject = {
  name: string;
  description: string;
};

export const backendProjects: BackendProject[] = [
  {
    name: 'Automated CI/CD',
    description:
      'I set up CI by adding a Test Suite on prod merges through GitHub Actions. I set up CD by setting GCP to serve a Docker image from the main branch of my repo, w/ auto redeploy when main is updated.\n',
  },
  {
    name: 'Event Driven Architecture',
    description:
      'I made and understand a Go Webserver which listens for json events, it has rules based on the type and context of the request determining where to send it. Code found here',
  },
  {
    name: 'Grafana Site Monitoring',
    description:
      'I set up a LGTM Grafana dashboard with manual & auto service queries so I can explore all the network activity between my services in the event of a failure',
  },
]