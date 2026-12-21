'use client'

import { createContext, createElement, useContext, type ReactElement, type ReactNode } from 'react'
import { validateThemeComponents } from '@gild-ui/core/catalog'
import { warnAboutMissingColors } from '@gild-ui/core/internal'
import { createTheme, type ThemeDefaults } from '@gild-ui/core/theme'
import { derivedBy } from '@gild-ui/shared/theme/derivedTheme'
import type { ProviderTheme } from '@gild-ui/shared/theme/exact'
import {
  colorSchemesOf,
  type NamedThemes,
  type ThemeSetOptions,
} from '@gild-ui/shared/theme/themeSet'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { platformTheme } from '../engine/platformTheme'
import { useServedTheme, warnIfUnconfigured } from '../engine/servedTheme'
import { EngineThemeProvider } from '../engine/styleEngine'
import type { ThemeProviderProps, ThemeSetProviderProps } from './ThemeProvider.types'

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

// One derived theme for each theme and `defaults`: the engine sees the same object on every render (on
// a server too, where `useMemo` keeps nothing between renders), and a phone's binding converts a theme
// once for each object. A theme that needs nothing added is its own derived theme on the web, so the
// theme the app gave `configure` is the very object its provider gives the engine.
const withDefaults = derivedBy((theme: Theme, defaults: ThemeDefaults) => {
  if (defaults !== noDefaults) return platformTheme(createTheme(theme, { defaults }))
  return platformTheme('up' in theme.breakpoints ? theme : createTheme(theme, {}))
})

// The same for each theme of a set: one record for each record of themes and `defaults`.
const allWithDefaults = derivedBy(
  (themes: Readonly<Record<string, Theme>>, defaults: ThemeDefaults): Record<string, Theme> =>
    Object.fromEntries(
      Object.entries(themes).map(([name, theme]) => [name, withDefaults(theme, defaults)])
    )
)

// The build tool of the app replaces this, so a production build drops the checks below; a program
// that compiles this source without Node's types still knows the name.
declare const process: { env: { NODE_ENV?: string } }

// Development only: the active theme's `components` are checked against the catalog, each distinct
// problem is warned about once, and a `components` object is checked once however many themes share it.
const checked = new WeakSet<object>()
const warned = new Set<string>()
const warnAboutComponents = (components: object | undefined) => {
  if (!components || checked.has(components)) return
  checked.add(components)
  for (const { message } of validateThemeComponents(components)) {
    if (warned.has(message)) continue
    warned.add(message)
    console.warn(message)
  }
}

// Whether a provider is inside another one: only the outermost renders the served theme.
const Nesting = createContext(false)

/**
 * The theme of the subtree, on the web and on a phone: one of the app's themes (`theme`), or several named
 * ones (`themes`) of which the switch shows one, with `defaults` merged in. The outermost provider of a
 * served page given one theme renders the theme given to `configure` until the browser has hydrated it.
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
  isRoot,
  ...set
}: Readonly<
  Omit<ThemeSetOptions<Readonly<Record<string, Theme>>>, 'theme' | 'themes'> & {
    children?: ReactNode
    theme?: Theme | string
    themes?: Readonly<Record<string, Theme>>
    isRoot?: boolean
  }
>) {
  const given = typeof theme === 'object' ? theme : undefined
  if (process.env.NODE_ENV !== 'production') {
    for (const each of themes ? Object.values(themes) : [given]) {
      warnAboutComponents(each?.components)
      if (each) warnAboutMissingColors(each)
    }
    warnIfUnconfigured()
  }
  const served = useServedTheme(useContext(Nesting))
  const derivedDefaults = defaults ? sameDefaults(defaults) : noDefaults
  // With themes every theme is on the page (on a phone, in memory) and the engine shows the chosen one.
  const props = themes
    ? {
        ...set,
        themes: allWithDefaults(themes, derivedDefaults),
        theme,
        colorSchemes: colorSchemesOf(themes, colorSchemes),
      }
    : { theme: withDefaults(served ?? given ?? darkTheme, derivedDefaults), isRoot }
  return createElement(
    Nesting.Provider,
    { value: true },
    createElement(EngineThemeProvider, props as never, children)
  )
}
