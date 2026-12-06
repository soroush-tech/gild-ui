// Type-level test, against the built declarations (`pnpm test:types`): with no themes registered,
// `ThemeProvider` takes the built-in theme and one that changes its values, and rejects a theme that adds
// a key, as the web's does - the app forgot to register its themes. A template checks a component as
// `new ThemeProvider(props)`, which is what this file writes.
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'

const light = createTheme(lightTheme, { palette: { primary: { main: '#0a7a5a' } } })
const brand = createTheme(darkTheme, {
  palette: {
    brand: { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' },
  },
})

export const builtIn = [
  new ThemeProvider({}),
  new ThemeProvider({ theme: darkTheme }),
  new ThemeProvider({ theme: light, defaults: { size: 'sm' } }),
]
// @ts-expect-error -- `palette.brand` is a key the built-in theme lacks
export const added = new ThemeProvider({ theme: brand })
