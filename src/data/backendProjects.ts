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
    name: 'Microservice -> Monolith',
    description:
      'I migrated my individualised services to one repo because I realised simpler is better.\nRewriting each from Node/Python to Go I was able to consolidate the many backends into one webserver in one repo.\n\nTo do this without my services going down, I split the work into phases and I used controlled deployments in GCP to ensure traffic always went to the working site.',
  },
  {
    name: 'Grafana Site Monitoring',
    description:
      'I set up Grafana (logs/metrics) so I can see traffic between services when something breaks',
  },
]
