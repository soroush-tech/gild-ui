// Type-level test, against the built declarations (`pnpm test:types`): the registered themes, given to
// `ThemeProvider` as a set, keep typing every component (`color="brand"`), and the switch takes their
// names: `useSwitchTheme()` with no type argument names the registered themes.
import {
  styled,
  ThemeProvider,
  ThemeScript,
  useSwitchTheme,
  when,
  whenScheme,
} from '@gild-ui/react'
import { useSwitchTheme as useSwitchThemeEntry } from '@gild-ui/react/useSwitchTheme'
import { ThemeScript as ThemeScriptEntry } from '@gild-ui/react/ThemeScript'
import { Button } from '@gild-ui/react/Button'
import { createTheme } from '@gild-ui/core/theme'
import { themes } from './themes'

export const Page = () => (
  <ThemeProvider themes={themes} defaultTheme="system" defaults={{ size: 'sm' }}>
    <Button color="brand">Go</Button>
  </ThemeProvider>
)
export const Controlled = () => <ThemeProvider themes={themes} defaultTheme="light" theme="dark" />
export const Panel = () => (
  <ThemeProvider
    themes={themes}
    defaultTheme="dark"
    switchKey="panel"
    colorSchemes={{ dark: 'dark' }}
  />
)
// @ts-expect-error -- `nope` is not a name of the set
export const BadDefault = () => <ThemeProvider themes={themes} defaultTheme="nope" />
// @ts-expect-error -- `nope` is not a name of the set
export const BadName = () => <ThemeProvider themes={themes} defaultTheme="light" theme="nope" />
export const BadKey = () => (
  // @ts-expect-error -- a theme of the set with a key the registered themes lack
  <ThemeProvider themes={{ ...themes, odd: { ...themes.light, nope: 1 } }} defaultTheme="light" />
)
export const Swapped = () => (
  <ThemeProvider themes={{ light: themes.dark, dark: createTheme(themes.light, {}) }} />
)
// @ts-expect-error -- a theme object goes in `themes`, never in `theme` beside them
export const ObjectTheme = () => <ThemeProvider themes={themes} theme={themes.dark} />

export function Switch() {
  const [name, setTheme] = useSwitchTheme()
  setTheme('dark')
  // Back to the system's colour scheme, which the name reports while the switch follows it.
  setTheme('system')
  // @ts-expect-error -- not a registered theme
  setTheme('nope')
  const shown: 'light' | 'dark' | 'system' | undefined = name
  const [, setPanel] = useSwitchThemeEntry<{ day: unknown; night: unknown }>('panel')
  setPanel('night')
  return shown
}

export const head = (
  <>
    <ThemeScript names={['light', 'dark']} defaultTheme="system" nonce="n" />
    <ThemeScriptEntry names={['light', 'dark']} defaultTheme="light" storageKey="theme" />
  </>
)
export const keys: string[] = [when('dark'), whenScheme('dark')]
// A style for one theme of the set: the key of `when(name)`, in a styled component.
export const Moon = styled('span')({ display: 'none', [when('dark')]: { display: 'inline' } })
