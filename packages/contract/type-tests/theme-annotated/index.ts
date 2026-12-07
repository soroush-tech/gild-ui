// A theme annotated with `Theme` in the theme file, with no suppression: the program must fail.
// `Theme` is the registered theme, and the registration is the type of these themes, so the
// annotation reads the theme it annotates; `expect-errors.txt` holds what the output must say. Leave
// a theme unannotated (`createTheme` types it), or annotate it with `ThemeShape`, which drops the
// keys it adds.
import { createTheme, defineThemes, lightTheme, type Theme } from '@gild-ui/core/theme'

const light: Theme = createTheme(lightTheme, {
  palette: {
    brand: { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' },
  },
})

export const themes = defineThemes({ light }, {})

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
