import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'

// The design studio's light theme, on darkTheme with lightTheme's surfaces and text: the step gives it
// lightTheme's selection controls and neutral.
export const light = createTheme(darkTheme, {
  control: lightTheme.control,
  palette: { default: lightTheme.palette.default },
  name: 'studio-light',
  colorScheme: 'light',
  background: lightTheme.background,
  text: lightTheme.text,
})
