// Set up by Gild UI (@soroush.design/cli init). Your themes: change any value, or add a theme.
// Every token is listed at https://gild-ui.soroush.design/react/theme/
import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react-hybrid'

const themes = defineThemes(
  {
    // Brand colors: palette: { primary: { main: ..., light: ..., dark: ..., contrastText: ... } }
    light: createTheme(lightTheme, {}),
    dark: createTheme(darkTheme, {}),
  },
  {} satisfies ThemeComponents
)

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}

export default themes
