import { createTheme, darkTheme, defineThemes, lightTheme, px, rem } from '@gild-ui/core/theme'

const brand = { palette: { primary: { main: '#1b5fd1', light: '#5b8ff9', dark: '#0d3c8c', contrastText: '#ffffff' } } }

export const themes = defineThemes({
  light: createTheme(lightTheme, {
    ...brand,
    radii: { md: px(10), lg: px(20) },
    space: { ...lightTheme.space, 10: px(96) },
    icon: { lg: rem(1.75) },
  }),
  dark: createTheme(darkTheme, { ...brand, blur: px(16) }),
})
