// The root: the theme's provider and hooks, and the styling system's names. Each of `ThemeProvider`,
// `useTheme`, `Direction` and `styled` is also an entry point of its own, as in `@gild-ui/react`. A
// phone's `PortalHost`, which an app renders once beside its `ThemeProvider`, is here too, and on
// `./Portal`.
export * from './ThemeProvider'
export * from './useTheme'
export * from './useSwitchTheme'
export * from './ThemeScript'
export * from './Direction'
export * from './styled'
export { useDefaultProps } from './hooks/useDefaultProps'
export { PortalHost } from './Portal'
export type { PortalHostProps } from './Portal'
export {
  alpha,
  apply,
  at,
  css,
  Global,
  keyframes,
  ms,
  negate,
  px,
  rem,
  StyleSheet,
  themeClass,
  useMediaQuery,
  useStyle,
  useStyleValue,
  when,
  whenScheme,
  withStyle,
  withTheme,
} from './engine/styleEngine'
export type { SharedStyleObject, SharedStyleValue, StyleTheme } from './engine/styleEngine'
export type { SlotOverride, SlotProps, StyleOverride } from './style/overrides'
export type { ComponentConfig, ThemeComponents } from '@gild-ui/shared/theme/themes'
