import { baseTheme, createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'
import { surfaces } from './surfaces'

// The neutral of 0.3, a surface tone, kept in the themes of the app.
export const light = createTheme(lightTheme, {
  palette: {
    primary: { main: '#0A7A5A' },
    default: { main: '#C4C4C4', light: '#D0D0D0', dark: '#BDBDBD', contrastText: '#1A1A1A' },
  },
})

export const dark = createTheme(darkTheme, {
  palette: {
    default: { main: '#424242', light: '#4D4D4D', dark: '#383838', contrastText: '#F2F3F4' },
  },
})

// A neutral that reads as text, and a theme with no neutral of its own: both are fine.
export const contrast = createTheme(lightTheme, {
  palette: { default: { main: '#545454', contrastText: '#F2F2F2' } },
})
export const brand = createTheme(lightTheme, { palette: { primary: { main: '#0A7A5A' } } })

// A neutral of the app's own scale, no hex color: it cannot be measured.
export const scaled = createTheme(darkTheme, {
  palette: { default: { main: surfaces.ink, contrastText: surfaces.paper } },
})

// Surfaces of the app's own: the neutral cannot be measured on them.
export const themes = defineThemes(
  {
    light,
    dark,
    sepia: createTheme(baseTheme, {
      colorScheme: 'light',
      background: surfaces,
      palette: { default: { main: '#5C5C5C' } },
    }),
  },
  {}
)
