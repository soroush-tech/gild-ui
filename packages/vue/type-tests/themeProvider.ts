// Type-level test, against the built declarations (`pnpm test:types`): with no themes registered,
// `ThemeProvider` takes the built-in theme and one that changes its values, and rejects a theme that adds
// a key, as the web's does - the app forgot to register its themes. A template checks a component as
// `new ThemeProvider(props)`, which is what this file writes.
import { h } from 'vue'
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { ThemeScript, useSwitchTheme, when, whenScheme } from '@gild-ui/vue'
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

// A set of themes: the names type `defaultTheme`, `theme` and the switch; each theme is checked as `theme` is.
const themes = { light, dark: darkTheme }
export const set = [
  new ThemeProvider({ themes, defaultTheme: 'system' }),
  new ThemeProvider({ themes, defaultTheme: 'light', theme: 'dark', defaults: { size: 'sm' } }),
  new ThemeProvider({
    themes: { day: lightTheme },
    defaultTheme: 'day',
    colorSchemes: { day: 'light' },
  }),
]
// @ts-expect-error -- `nope` is not a name of the set
export const badDefault = new ThemeProvider({ themes, defaultTheme: 'nope' })
// @ts-expect-error -- `palette.brand` is a key the built-in theme lacks, in a set too
export const addedInSet = new ThemeProvider({ themes: { light, brand }, defaultTheme: 'light' })

export function useSwitch() {
  const [name, setTheme] = useSwitchTheme<typeof themes>()
  setTheme('dark')
  // Back to the system's colour scheme, which the name reports while the switch follows it.
  setTheme('system')
  // @ts-expect-error -- not a name of the set
  setTheme('nope')
  const shown: 'light' | 'dark' | 'system' | undefined = name.value
  return shown
}
export const keys: string[] = [when('dark'), whenScheme('dark')]
export const script = h(ThemeScript, {
  names: ['light', 'dark'],
  defaultTheme: 'light',
  nonce: 'n',
})
