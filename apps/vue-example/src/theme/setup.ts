// Configures the styling once for the whole program, as the command line writes it for a web app:
// what a component reads with no provider above it is the theme the app starts in. The entry of the
// app calls setup() before the first render; the same call again does nothing.
import { configure, rtl } from '@gild-ui/vue/engine'
import { themes } from './themes'

export function setup(): void {
  // `rtl()` has every class hold both directions: the page flips with the `dir` of <html>.
  configure({ serverTheme: themes.light, plugins: [rtl()] })
}
