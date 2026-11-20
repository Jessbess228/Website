export type OsiLayer = {
  number: number
  name: string
  description: string
}

/** Display order: layer 7 at the top through 1 at the bottom. */
export const osiLayers: OsiLayer[] = [
  {
    number: 7,
    name: 'Application',
    description:
      'What you click and read in the browser: the React portfolio, project routes, and the Sync Consulting builder UI. Requests start here when you load a page, submit a booking form, or open the CMS.',
  },
  {
    number: 6,
    name: 'Presentation',
    description:
      'How data is shaped for another program to consume: HTML and JSON from Django, layout JSON from the CMS, and React turning API responses into components on the screen.',
  },
  {
    number: 5,
    name: 'Session',
    description:
      'Conversation state across requests — for example staying signed in while you edit a page in Puck, or the browser remembering enough context to complete a multi-step flow without starting over.',
  },
  {
    number: 4,
    name: 'Transport',
    description:
      'Reliable delivery over the network: HTTPS between your browser and nginx, then proxied connections from the portfolio container to the Sync app and the puppies API on Cloud Run.',
  },
  {
    number: 3,
    name: 'Network',
    description:
      'Routing to the right service: DNS for jessicaberry.info, GCP load balancing, and nginx choosing whether a path is static files, Django, or the website-builder / cms-api upstream.',
  },
  {
    number: 2,
    name: 'Data Link',
    description:
      'Framed, checked handoffs on the wire — TLS records on the public internet and trusted links between Google’s edge and your Cloud Run instances so payloads arrive intact.',
  },
  {
    number: 1,
    name: 'Physical',
    description:
      'The actual hardware under everything: data-center machines, NICs, fiber, and the regional GCP footprint (for example asia-east1) where the website and sync services run.',
  },
]