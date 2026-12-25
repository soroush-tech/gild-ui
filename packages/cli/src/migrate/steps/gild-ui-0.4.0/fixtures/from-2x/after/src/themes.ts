// Set up by @soroush.tech/design-system init. Your themes: change any value, or add a theme.
import { darkTheme, createTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

export const themes = defineThemes({
  light: createTheme(darkTheme, {
    selectionControl: lightTheme.selectionControl,
    palette: { default: lightTheme.palette.default },
    name: 'light',
    colorScheme: 'light',
    background: { default: '#EEEEEE', paper: '#FFFFFF' },
    skeleton: {
      base: '#1A1A1A1C',
      highlight: '#FFFFFFA6',
    },
  }),
  dark: createTheme(darkTheme, {
    name: 'dark',
    colorScheme: 'dark',
  }),
}, {})

export default themes

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}

// Style props take raw values (p="13px") as in 2.x; remove this block and they take only your themes' tokens: https://github.com/soroush-tech/gild-ui/blob/main/packages/react/docs/theming.md#defining-and-registering-your-themes
declare module '@soroush.tech/styled-system' {
  interface Register {
    values: 'wide'
  }
}
