// The provider takes one of the registered themes and rejects an object with a key no theme has.
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { themes } from '../shared/themes'

export const Ok = () => (
  <ThemeProvider theme={themes.dark} defaults={{ size: 'sm' }}>
    ok
  </ThemeProvider>
)

const unknownKey = { ...themes.dark, nonsense: true }

export const Bad = () => (
  // @ts-expect-error -- 'nonsense' is not a key of the registered themes
  <ThemeProvider theme={unknownKey}>no</ThemeProvider>
)

// `isRoot` is a prop of a provider given one theme: the app's own element (`<html>`) holds that theme. A
// provider given `themes` declares the whole set itself, and takes none.
export const Root = () => (
  <ThemeProvider theme={themes.dark} isRoot>
    ok
  </ThemeProvider>
)

export const RootOfSet = () => (
  // @ts-expect-error -- `isRoot` is not a prop of a provider given `themes`
  <ThemeProvider themes={themes} defaultTheme="dark" isRoot>
    no
  </ThemeProvider>
)
