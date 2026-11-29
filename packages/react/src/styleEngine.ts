// The one module that sets the styling engine up, and the only door to it: everything the package
// takes from the engine is imported from here, so no entry point can reach the engine before this
// call. Its top-level call is a side effect, so `package.json` lists this module's built files in
// `sideEffects`; the rest of the package is free of them.
//
// `cache` is the library's own, so the engine, the `CacheProvider` an app renders over
// `styleCache` and the server extraction write to one cache, and a page holds each rule once.
// `theme` is what a server component reads, as it has no provider above it: the app's default theme,
// the one `defineThemes` records (the first theme, or `options.default`), and the library's own
// theme in an app that defines none. The theme module of an app may run before or after this one,
// so the engine is also subscribed once: a theme recorded later replaces the engine's. `modes` is `tokenModes` of the core, and the
// two keys an app's theme adds (the base theme has neither, and `modes` names only keys it has) are
// `rawKeys`: `components` and `defaults` stay real values.
//
// Only names the engine's server components build also has are here: a client-only name
// (`CacheProvider`, `useMediaQuery`) is imported by a client module of its own.
import './theme/bridge'
import { configure, getEngine } from '@umber-style/react'
import { baseTheme, getDefaultTheme, onDefaultTheme, tokenModes } from '@gild-ui/core/theme'
import styleCache from './engine/styleCache'

configure({
  cache: styleCache,
  theme: getDefaultTheme() ?? baseTheme,
  modes: tokenModes,
  rawKeys: ['components', 'defaults'],
})

onDefaultTheme((theme) => getEngine().setTheme(theme))

export {
  alpha,
  css,
  getEngine,
  Global,
  keyframes,
  negate,
  setNonceSource,
  StyleSheet,
  subtract,
  ThemeProvider,
  useStyle,
  useStyleValue,
  useTheme,
  withStyle,
  withTheme,
} from '@umber-style/react'
export type { AlphaColor, LiveValue } from '@umber-style/react'
