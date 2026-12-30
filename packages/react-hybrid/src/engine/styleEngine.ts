// The one module that imports the engine's hybrid entry, and the only door to it: every other file
// takes the engine's names from here. At run time the entry is the web binding, or the binding for
// phones under the `react-native` condition; for the compiler it is one set of declarations. It
// configures nothing: the app does, once, with `configure` of `@gild-ui/react-hybrid/engine`.
import './bridge'
import type { HybridTheme } from '@gild-ui/shared/hybrid/theme'

// The transitions of a style, from the engine's motion package, which knows no framework.
export { animation, transition, transitions } from '@umber-style/motion'
// The props that make a phone animate a change of layout (none on the web, whose style moves a grid
// track): from the subpath that loads no animation library, its file for phones under the `react-native`
// condition.
export { useLayoutTransition } from '@umber-style/motion/react-hybrid/layout'

export {
  add,
  alpha,
  apply,
  asIs,
  at,
  configure as configureEngine,
  css,
  defineTheme,
  Direction,
  divide,
  em,
  fallback,
  ms,
  multiply,
  negate,
  px,
  rem,
  state,
  subtract,
  themeClass,
  ThemeProvider as EngineThemeProvider,
  ThemeScope,
  useMediaQuery,
  useStyle,
  useStyleValue,
  useSwitchTheme as engineUseSwitchTheme,
  useTheme,
  val,
  variable,
  when,
  whenScheme,
  withStyle,
  withTheme,
} from '@umber-style/react-hybrid'
export type {
  CachePlugin,
  SharedAnyStyleInput,
  DirectionProps,
  MotionOptions,
  GlobalStyleObject,
  SharedEm,
  SharedEntry,
  SharedPercent,
  SharedProperties,
  SharedRem,
  SharedStyleFunction,
  SharedStyleInput,
  SharedStyleObject,
  SharedStyleResult,
  SharedStyledComponent,
  SharedStyleValue,
  SheetStyleProp,
  StyledOptions,
  UmberCache,
} from '@umber-style/react-hybrid'

/**
 * The theme a style function is given (`styled`, `StyleSheet.create`, `keyframes`, `Global`): the app's
 * theme with its lengths typed as numbers. On a phone they are the numbers; on the web each is the CSS
 * variable of its token, which the engine's `multiply`, `add`, `subtract`, `divide` and `negate` turn
 * into a `calc()`. Never compute on a token with `*` or `+`, and never build a string from one.
 */
export type StyleTheme = HybridTheme

// The engine's names that hand a style function the theme, which the engine types as a style function
// receives it (`SharedTheme` of the app's theme): `styled` makes a styled component (Gild UI's `styled`,
// `../style/styled`, is the one caller), `StyleSheet` makes sheets of named styles, `keyframes` registers
// an animation and returns its name, for the `web` part of a style, and `Global` writes global styles
// while it is rendered, on the web, and renders nothing on a phone.
export { Global, keyframes, StyleSheet, styled } from '@umber-style/react-hybrid'
