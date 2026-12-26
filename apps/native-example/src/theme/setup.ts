// Configures the styling once for the whole program, as the command line writes it for a web app:
// what a component reads with no provider above it is the theme the app starts in. The entry of the
// app calls setup() before the first render; the same call again does nothing.
import { animated } from '@gild-ui/react-native/animated'
import { configure, rtl } from '@gild-ui/react-native/engine'
import { themes } from './themes'

export function setup(): void {
  // `rtl()` flips what the platform does not mirror under a `Direction`; `animated` (react-native-reanimated)
  // is the animation driver, so transitions, Collapse, Sidebar and the Tabs indicator move.
  configure({ serverTheme: themes.light, plugins: [rtl()], animated })
}
