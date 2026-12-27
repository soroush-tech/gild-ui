// The root: the theme's provider and hooks, and the styling system's names. Each name is also an entry
// point of its own where `@gild-ui/react` has one (`@gild-ui/vue/useTheme`).
import './bridge'
export * from './ThemeProvider'
export * from './useTheme'
export * from './useSwitchTheme'
export * from './ThemeScript'
export * from './useDefaultProps'
export * from './Direction'
export { styled } from './styled'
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
  useStyle,
  useStyleValue,
  when,
  whenScheme,
} from '@umber-style/vue'
export type { LiveValue } from '@umber-style/vue'
export type { SlotOverride, SlotProps, StyleOverride } from './overrides'
export type { ComponentConfig, StyleTheme } from '@gild-ui/shared/theme/themes'
export type { ThemeComponents } from './themeComponents'
