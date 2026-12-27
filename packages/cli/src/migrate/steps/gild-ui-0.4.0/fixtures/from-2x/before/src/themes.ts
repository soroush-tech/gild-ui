// Set up by @soroush.tech/design-system init. Your themes: change any value, or add a theme.
import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'

const themes = {
  light: createTheme(baseTheme, {
    name: 'light',
    colorScheme: 'light',
    background: { default: '#EEEEEE', paper: '#FFFFFF' },
    skeleton: {
      highlight: '#FFFFFFA6',
    },
  }),
  dark: createTheme(baseTheme, {
    name: 'dark',
    colorScheme: 'dark',
  }),
}

export default themes
