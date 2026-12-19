import { createTheme, lightTheme, px } from '@gild-ui/core/theme'

export const shared = { name: 'dark' }

export const compact = createTheme(lightTheme, {
  radii: { sm: px(2), md: '6px' },
  icon: { sm: '0.875rem', md: '1.125rem' },
  space: lightTheme.space,
})
