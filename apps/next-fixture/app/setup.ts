import { configure } from '@gild-ui/react/engine'
import { themes } from './theme'

/**
 * Configures the engine, once for the program: what server components, and the page until the
 * browser hydrates, read with no provider above them is the light theme. The server (`register()`
 * of instrumentation.ts), the build (the root layout) and the browser (instrumentation-client.ts)
 * all call it; the same call again does nothing.
 */
export function setup(): void {
  configure({ serverTheme: themes.light })
}
