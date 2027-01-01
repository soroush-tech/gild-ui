// Set up by @gild-ui/cli migrate. Configures the engine once for the whole program.
// What a server component reads with no provider above it, and what the page shows until the
// browser hydrates, is the theme the app starts in. Importing this module configures the engine,
// so every entry of the app imports it first, before any module that styles; the same call again
// does nothing.
import { configure } from '@gild-ui/react/engine'
import { themes } from './editorTheme'

export function setup(): void {
  configure({ serverTheme: themes.editor })
}

setup()
