import { http, HttpResponse } from 'msw'

/** The mock API: what it answers, by method and path. Add a handler for each call the app makes. */
export const handlers = [
  http.get('/api/greeting', () => HttpResponse.json({ message: 'Hello from the mock API' })),
]
