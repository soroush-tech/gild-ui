// The one module that re-exports the styling engine, and the only door to it: everything the package
// takes from the engine is imported from here. It configures nothing: the app does, once, with
// `configure` of `@gild-ui/react/engine`, in its setup module, which each entry of the app calls before
// the first render. Until the engine is configured a styled component works with the engine's own defaults.
//
// Only names the engine's server components build also has are here: a client-only name
// (`CacheProvider`, `useMediaQuery`) is imported by a client module of its own.
// The registration of the themes with the engine is the platform's: `#bridge` is `theme/bridge.ts` (the
// web's binding) here and in `@gild-ui/react`, and the bridge of `@gild-ui/react-native` in its build.
import '#bridge'

export {
  alpha,
  apply,
  asIs,
  at,
  configure as configureEngine,
  css,
  defineTheme,
  Direction,
  fallback,
  getEngine,
  Global,
  keyframes,
  ms,
  negate,
  px,
  rem,
  setNonceSource,
  StyleSheet,
  subtract,
  themeAttributes,
  themeClass,
  ThemeProvider,
  ThemeScript,
  themeScript,
  useStyle,
  useStyleValue,
  useTheme,
  val,
  variable,
  when,
  whenScheme,
  withStyle,
  withTheme,
} from '@umber-style/react'
export type {
  AlphaColor,
  DirectionProps,
  LiveValue,
  ThemeChoices,
  ThemeScriptOptions,
  ThemeScriptProps,
} from '@umber-style/react'
