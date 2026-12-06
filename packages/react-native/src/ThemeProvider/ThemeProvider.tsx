import '../bridge'
import type { ReactElement, ReactNode } from 'react'
import { ThemeProvider as NativeThemeProvider } from '@umber-style/react-native'
import { createTheme, type ThemeDefaults } from '@gild-ui/core/theme'
import { warnAboutMissingColors } from '@gild-ui/core/internal'
import { derivedBy } from '../../../react/src/theme/derivedTheme'
import { darkTheme, type Theme } from '../../../react/src/theme/themes'
import { phoneTheme } from '../phoneTheme'
import type { ThemeProviderProps } from '../../../react/src/theme/ThemeProvider'
import type { ProviderTheme } from '../../../react/src/theme/exact'

const noDefaults: ThemeDefaults = {}

// The first `defaults` object of each content stands for every object of that content: a literal
// in a component is a new object each render, and the derived theme is kept by the object.
const known = new Map<string, ThemeDefaults>()
const sameDefaults = (defaults: ThemeDefaults) => {
  const key = JSON.stringify(defaults)
  const first = known.get(key)
  if (first) return first
  known.set(key, defaults)
  return defaults
}

// One derived theme for each theme and `defaults`: the binding converts a theme once for each
// object, so a provider hands it the same object on every render.
const withDefaults = derivedBy((theme: Theme, defaults: ThemeDefaults) => {
  if (defaults !== noDefaults) return phoneTheme(createTheme(theme, { defaults }))
  return phoneTheme('up' in theme.breakpoints ? theme : createTheme(theme, {}))
})

/**
 * The theme of the subtree: the same props as `@gild-ui/react`'s provider, over the binding for
 * phones. It renders no element, so there is nothing to server-render and no class to hydrate.
 */
export function ThemeProvider<T extends ProviderTheme = Theme>(
  props: Readonly<ThemeProviderProps<T>>
): ReactElement
export function ThemeProvider<T extends ProviderTheme = Theme>({
  children,
  theme,
  defaults,
}: Readonly<{ children?: ReactNode; theme?: T; defaults?: ThemeDefaults }>) {
  // Development only: a theme that lacks a palette colour is warned about once.
  if (theme) warnAboutMissingColors(theme)
  return (
    <NativeThemeProvider
      theme={withDefaults(theme ?? darkTheme, defaults ? sameDefaults(defaults) : noDefaults)}
    >
      {children}
    </NativeThemeProvider>
  )
}
