import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'

export const themes = {
  light: createTheme(baseTheme, { name: 'light', colorScheme: 'light' }),
  dark: createTheme(baseTheme, { name: 'dark', colorScheme: 'dark' }),
}
