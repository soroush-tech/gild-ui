import { setup } from './theme/setup'

/** Next.js calls it once when the server starts (`next start`, `next dev`). */
export function register(): void {
  setup()
}
