import { configure, rtl } from '@gild-ui/react/engine'
import { themes } from './theme'

/**
 * Configures the engine, once for the program: what server components, and the page until the
 * browser hydrates, read with no provider above them is the light theme. The server (`register()`
 * of instrumentation.ts), the build (the root layout) and the browser (instrumentation-client.ts)
 * all call it; the same call again does nothing. `rtl()` writes both directions of every class, so
 * one server sends the same CSS for a page in either direction (`proxy.ts` and the root layout
 * choose the direction of each request).
 */
export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [rtl()] })
}
