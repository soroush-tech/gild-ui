// Set up by Gild UI (@soroush.design/cli init). Configures the engine once, on the web and on a phone.
// A page shows the theme the app starts in until it hydrates. The entry of the app calls setup()
// first, before anything renders; the same call again does nothing.
import { configure } from '@gild-ui/react-hybrid/engine'
import themes from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light })
}
