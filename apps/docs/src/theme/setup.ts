import { configure } from '@gild-ui/react/engine'
import themes from './themes'

/**
 * Configures the engine, once for the program: what a server component reads with no provider above
 * it is the theme the provider starts in (dark, see ThemeModeProvider). `+onCreateGlobalContext`
 * calls it on the server and in the browser; the same call again does nothing.
 */
export function setup(): void {
  configure({ serverTheme: themes.dark })
}
