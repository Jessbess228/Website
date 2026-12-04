const firstVisitKey = 'portfolio:first-visit-sent'

export function sendFirstVisitEvent(): void {
  try {
    if (window.localStorage.getItem(firstVisitKey)) return
  } catch (error) {
    console.error('Could not check first-visit marker:', error)
    return
  }

  void fetch('/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'site_first_visit' }),
  })
    .then((response) => {
      if (!response.ok) throw new Error(`Event request failed with status ${response.status}`)
      window.localStorage.setItem(firstVisitKey, '1')
    // Note: local storage meaning that every access from a new browser profile will trigger event generation (no cookies)
    })
    .catch((error: unknown) => {
      console.error('Could not send first-visit event:', error)
    })
}
