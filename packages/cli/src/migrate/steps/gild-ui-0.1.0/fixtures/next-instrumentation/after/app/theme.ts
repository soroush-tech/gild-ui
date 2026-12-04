import { baseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'

export const themes = defineThemes({
  light: createTheme(baseTheme, { name: 'light', colorScheme: 'light' }),
  dark: createTheme(baseTheme, { name: 'dark', colorScheme: 'dark' }),
}, {})
