import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

// A light theme on darkTheme with lightTheme's surfaces and text, as the design studio wrote one on 0.3:
// it takes darkTheme's selection controls and neutral, made for dark surfaces.
export const studio = createTheme(darkTheme, {
  selectionControl: lightTheme.selectionControl,
  palette: { default: lightTheme.palette.default },
  name: 'light-on-dark',
  colorScheme: 'light',
  background: lightTheme.background,
  text: lightTheme.text,
})

// A dark theme on lightTheme, known by its text, with a palette of its own that sets no neutral: its
// selection controls are written, its neutral reported.
export const night = createTheme(lightTheme, {
  selectionControl: darkTheme.selectionControl,
  text: darkTheme.text,
  palette: { primary: { main: '#7FD1B9' } },
})

// A light theme on darkTheme that sets both groups itself, and a light theme on lightTheme: both stay.
export const settled = createTheme(darkTheme, {
  colorScheme: 'light',
  selectionControl: { ...lightTheme.selectionControl, color: '#616161' },
  palette: { default: lightTheme.palette.default },
})
export const brand = createTheme(lightTheme, { colorScheme: 'light' })

export const themes = defineThemes({ light: studio, dark: night }, {})
