import { setup } from '../theme/setup'

// Vike runs this once when the server starts (the development server, the prerender) and once in
// the browser, before any page renders: the engine is configured once for the whole program.
export function onCreateGlobalContext(): void {
  setup()
}
