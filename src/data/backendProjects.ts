import { contact } from './resume'

export type BackendProject = {
  name: string
  /** Text before the “here” link  */
  description: string
  codeUrl?: string
  /** Text after the “here” link. Omit for a lone “.” after the link. */
  descriptionContinued?: string
}

export const backendProjects: BackendProject[] = [
  {
    name: 'Automated CI/CD',
    description:
      'I set up CI by adding a Test Suite that checks base functionality on prod merges through GitHub Actions to prevent regression. Code found ',
    codeUrl: 'https://github.com/jessbess228/Website',
    descriptionContinued:
      '\nI set up CD by setting GCP to serve a Docker image from the main branch of my repo, w/ auto redeploy when main is updated.',
  },
  {
    name: 'Event Driven Architecture',
    description:
      'I made and understand a Go Webserver which listens for json events, it has rules based on the type and context of the request determining where to send it. Code found ',
    codeUrl: contact.github.url,
  },
  {
    name: 'Grafana Site Monitoring',
    description:
      'I set up a LGTM Grafana dashboard with manual & auto service queries so I can explore all the network activity between my services in the event of a failure',
  },
]