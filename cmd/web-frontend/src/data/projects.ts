export type Project = {
  /** URL path segment and React Router key */
  slug: string
  title: string
  summary: string
  /** Tech chips shown on the tile / project header */
  stack: string[]
  body: string[]
}

/** Ordered list shown on the home Projects section. */
export const projects: Project[] = [
  {
    slug: 'puppies',
    title: 'Dog Breed Data Collection',
    summary:
      'A Go data API that collects dog breed information and serves it to the portfolio’s Puppies page.',
    stack: ['Go', 'SQLite', 'REST API'],
    body: [
      'This services provides an API for the portfolio’s Puppies page containg dog breed data from a publically available source (The Dog API). It periodically fetches dog profiles from The Dog API, stores unique breed data in SQLite, and exposes a searchable Go REST API.',
      'The browser requests data directly from the Puppy API’s public URL, so the API allows the portfolio website’s origin through CORS.',
    ],
  },
  {
    slug: 'site-builder',
    title: 'Website Builder',
    summary:
      'A separate website-building app for Sync Consulting, embedded in the portfolio and connected through an Nginx proxy.',
    stack: ['React', 'Vite', 'Puck'],
    body: [
      'The website builder is a separate Vite + React app that uses Puck as a visual page editor and includes a booking form with email integration.',
      'It is standalone and can be accessed at /website-builder/ so that it will be easier to implement on its own domain when required',
      'The layout is stored in a bucket on GCP and can be edited by clicking the pen icon in the footer. Saving persists this updated page layout.',
    ],
  },
]

/** Find a project by URL slug, or undefined if the slug is unknown. */
export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
