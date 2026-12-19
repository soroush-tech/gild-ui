import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

const brand = { palette: { primary: { main: '#1b5fd1', light: '#5b8ff9', dark: '#0d3c8c', contrastText: '#ffffff' } } }

export const themes = defineThemes({
  light: createTheme(lightTheme, {
    ...brand,
    radii: { md: '10px', lg: '20px' },
    space: { ...lightTheme.space, 10: '96px' },
    icon: { lg: '1.75rem' },
  }),
  dark: createTheme(darkTheme, { ...brand, blur: '16px' }),
})
