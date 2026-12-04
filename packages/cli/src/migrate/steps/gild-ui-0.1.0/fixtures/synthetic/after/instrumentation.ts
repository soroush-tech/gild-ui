import { setup } from './src/setup'

/** Next.js calls it once when the server starts (`next start`, `next dev`). */
export function register(): void {
  setup()
}
