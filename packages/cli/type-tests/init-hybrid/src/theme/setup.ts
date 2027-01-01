// Set up by Gild UI (@gild-ui/cli init). Configures the engine once, on the web and on a phone.
// A page shows the theme the app starts in until it hydrates. Importing this module configures the
// engine, so the entry of the app imports it first, before any module that styles; the same call
// again does nothing.
import { configure } from '@gild-ui/react-hybrid/engine'
import themes from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light })
}

setup()
