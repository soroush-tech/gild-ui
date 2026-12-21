// The one module that imports the engine's hybrid entry, and the only door to it: every other file
// takes the engine's names from here. At run time the entry is the web binding, or the binding for
// phones under the `react-native` condition; for the compiler it is one set of declarations. It
// configures nothing: the app does, once, with `configure` of `@gild-ui/react-hybrid/engine`.
import './bridge'
import {
  Global as engineGlobal,
  keyframes as engineKeyframes,
  StyleSheet as engineStyleSheet,
  styled as engineStyled,
} from 'umber-style/react-hybrid'
import type { SharedStyleBase, SharedStyled } from 'umber-style/react-hybrid'
import type { HybridTheme } from '@gild-ui/shared/hybrid/theme'

// The transitions of a style, from the engine's motion package, which knows no framework.
export { animation, transition, transitions } from '@umber-style/motion'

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
} from 'umber-style/react-hybrid'
export type {
  CachePlugin,
  DirectionProps,
  MotionOptions,
  GlobalStyleObject,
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
} from 'umber-style/react-hybrid'

/**
 * The theme a style function is given (`styled`, `StyleSheet.create`, `keyframes`, `Global`): the app's
 * theme with its lengths typed as numbers. On a phone they are the numbers; on the web each is the CSS
 * variable of its token, which the engine's `multiply`, `add`, `subtract`, `divide` and `negate` turn
 * into a `calc()`. Never compute on a token with `*` or `+`, and never build a string from one.
 */
export type StyleTheme = HybridTheme

// The engine's names that hand a style function the theme, typed with `StyleTheme`. The engine types them
// with the theme as the app wrote it (lengths in `px`), which a phone never hands a style function.
/** Makes a styled component; Gild UI's `styled` (`../style/styled`) is the one caller. */
export const styled = engineStyled as unknown as SharedStyled<StyleTheme>
/** Makes sheets of named styles. */
export const StyleSheet = engineStyleSheet as unknown as SharedStyleBase<StyleTheme>['StyleSheet']
/** Registers an animation and returns its name, for the `web` part of a style. */
export const keyframes = engineKeyframes as unknown as SharedStyleBase<StyleTheme>['keyframes']
/** Writes global styles while it is rendered, on the web; renders nothing on a phone. */
export const Global = engineGlobal as unknown as SharedStyleBase<StyleTheme>['Global']
