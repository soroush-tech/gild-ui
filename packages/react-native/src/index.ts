// The root: the theme's provider and hooks, and the styling system's names that a phone has. Each
// name is also an entry point of its own where `@gild-ui/react` has one (`@gild-ui/react-native/useTheme`).
export * from './ThemeProvider'
export * from './useTheme'
export * from './useSwitchTheme'
export * from './Direction'
export { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
export { styled } from '@gild-ui/react-core/style/styled'
export {
  alpha,
  apply,
  at,
  css,
  keyframes,
  ms,
  negate,
  px,
  rem,
  StyleSheet,
  useMediaQuery,
  useStyle,
  useStyleValue,
  when,
  whenScheme,
  withStyle,
  withTheme,
} from '@umber-style/react-native'
export type { SlotOverride, SlotProps, StyleOverride } from './platform/overrides'
export type { ComponentConfig, StyleTheme, ThemeComponents } from '@gild-ui/shared/theme/themes'
