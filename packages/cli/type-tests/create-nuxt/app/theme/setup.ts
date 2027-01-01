// Set up by Gild UI (@gild-ui/cli init). Configures the engine once for the whole program.
// What a server component reads with no provider above it, and what the page shows until the
// browser hydrates, is the theme the app starts in. Importing this module configures the engine,
// so every entry of the app imports it first, before any module that styles; the same call again
// does nothing.
import { configure } from '@gild-ui/vue/engine'
import { themeCookie } from '@gild-ui/nuxt/cookie'
import themes from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [themeCookie()] })
}

setup()
