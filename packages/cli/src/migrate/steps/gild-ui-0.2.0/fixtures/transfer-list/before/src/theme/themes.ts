import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

export const themes = defineThemes({
  light: createTheme(lightTheme, { palette: { primary: { main: '#2563eb' } } }),
  dark: darkTheme,
})

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
