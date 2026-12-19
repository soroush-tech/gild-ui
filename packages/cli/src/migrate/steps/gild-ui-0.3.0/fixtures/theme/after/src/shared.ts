import { createTheme, lightTheme, px, rem } from '@gild-ui/core/theme'

export const shared = { name: 'dark' }

export const compact = createTheme(lightTheme, {
  radii: { sm: px(2), md: px(6) },
  icon: { sm: rem(0.875), md: rem(1.125) },
  space: lightTheme.space,
})
