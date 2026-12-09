import '../bridge'
import type { ReactElement, ReactNode } from 'react'
import { ThemeProvider as NativeThemeProvider } from '@umber-style/react-native'
import { createTheme, type ThemeDefaults } from '@gild-ui/core/theme'
import { warnAboutMissingColors } from '@gild-ui/core/internal'
import { derivedBy } from '@gild-ui/shared/theme/derivedTheme'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { phoneTheme } from '../phoneTheme'
import type {
  ThemeProviderProps,
  ThemeSetProviderProps,
} from '../../../react/src/theme/ThemeProvider'
import type { ProviderTheme } from '@gild-ui/shared/theme/exact'
import {
  colorSchemesOf,
  type NamedThemes,
  type ThemeSetOptions,
} from '@gild-ui/shared/theme/themeSet'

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

// The same for each theme of a set: one record for each record of themes and `defaults`.
const allWithDefaults = derivedBy(
  (themes: Readonly<Record<string, Theme>>, defaults: ThemeDefaults): Record<string, Theme> =>
    Object.fromEntries(
      Object.entries(themes).map(([name, theme]) => [name, withDefaults(theme, defaults)])
    )
)

/**
 * The theme of the subtree: the same props as `@gild-ui/react`'s provider, over the binding for
 * phones. It renders no element, so there is nothing to server-render and no class to hydrate. Given
 * `themes`, it renders the theme of the chosen name: `useSwitchTheme` chooses it, in memory, and
 * `'system'` follows the platform's colour scheme while nothing is chosen.
 */
export function ThemeProvider<Themes extends NamedThemes>(
  props: Readonly<ThemeSetProviderProps<Themes>>
): ReactElement
export function ThemeProvider<T extends ProviderTheme = Theme>(
  props: Readonly<ThemeProviderProps<T>>
): ReactElement
export function ThemeProvider({
  children,
  theme,
  themes,
  defaults,
  colorSchemes,
  ...set
}: Readonly<
  Omit<ThemeSetOptions<Readonly<Record<string, Theme>>>, 'theme' | 'themes'> & {
    children?: ReactNode
    theme?: Theme | string
    themes?: Readonly<Record<string, Theme>>
  }
>) {
  const given = typeof theme === 'object' ? theme : undefined
  // Development only: a theme that lacks a palette colour is warned about once.
  for (const each of themes ? Object.values(themes) : [given]) {
    if (each) warnAboutMissingColors(each)
  }
  const derivedDefaults = defaults ? sameDefaults(defaults) : noDefaults
  if (themes) {
    return (
      <NativeThemeProvider
        {...set}
        themes={allWithDefaults(themes, derivedDefaults)}
        theme={theme as string | undefined}
        colorSchemes={colorSchemesOf(themes, colorSchemes)}
      >
        {children}
      </NativeThemeProvider>
    )
  }
  return (
    <NativeThemeProvider theme={withDefaults(given ?? darkTheme, derivedDefaults)}>
      {children}
    </NativeThemeProvider>
  )
}
