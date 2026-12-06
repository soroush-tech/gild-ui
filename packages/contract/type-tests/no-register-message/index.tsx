// A theme that adds a palette color, given to the provider of an app that forgot to register its
// themes, with no suppression: the program must fail, and `expect-errors.txt` holds what its output
// must say - the line that registers them.
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { createTheme, lightTheme } from '@gild-ui/core/theme'

const light = createTheme(lightTheme, {
  palette: {
    brand: { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' },
  },
})

export const App = () => <ThemeProvider theme={light}>app</ThemeProvider>
