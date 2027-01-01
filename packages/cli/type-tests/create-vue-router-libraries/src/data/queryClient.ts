import { QueryClient } from '@tanstack/vue-query'

let browserClient: QueryClient | undefined

/**
 * The app's query client, which src/theme/plugins.ts installs on each Vue app. In the browser there
 * is one, so the whole app shares its cache; on the server each page gets its own, so no request
 * sees another's data.
 */
export function getQueryClient() {
  if (typeof window === 'undefined') return new QueryClient()
  browserClient ??= new QueryClient()
  return browserClient
}
