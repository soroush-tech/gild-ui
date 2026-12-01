// Set up by @soroush.design/cli migrate. Configures the engine once for the whole program.
// What a server component reads with no provider above it, and what the page shows until the
// browser hydrates, is the theme the app starts in. Every entry of the app calls setup() first; the
// same call again does nothing.
import { configure } from '@gild-ui/react/engine'
import { editorTheme } from './editorTheme'

export function setup(): void {
  configure({ serverTheme: editorTheme })
}
