import { setup } from '#src/theme/setup'

/** Runs once when the server starts (the development server, the prerender) and once in the browser, before any page renders. */
export function onCreateGlobalContext(): void {
  setup()
}
