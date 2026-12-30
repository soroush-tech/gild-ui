// @if vue
import { QueryClient } from '@tanstack/vue-query'
// @else
import { QueryClient } from '@tanstack/react-query'
// @endif

let browserClient: QueryClient | undefined

/**
// @if vue
 * The app's query client, which the plugins module installs on each Vue app. In the browser there
 * is one, so the whole app shares its cache; on the server each page gets its own, so no request
 * sees another's data.
// @else
 * The app's query client, which Providers gives every component. In the browser there is one, so
 * the whole app shares its cache; on the server each render gets its own, so no request sees
 * another's data.
// @endif
 */
export function getQueryClient() {
  if (typeof window === 'undefined') return new QueryClient()
  browserClient ??= new QueryClient()
  return browserClient
}
