'use client'

import { createContext, useContext, useSyncExternalStore } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { derivedBy } from '@gild-ui/shared/theme/derivedTheme'
import type { Exact, ProviderTheme } from '@gild-ui/shared/theme/exact'
import {
  colorSchemesOf,
  type NamedThemes,
  type ThemeSetOptions,
} from '@gild-ui/shared/theme/themeSet'
import { getEngine, ThemeProvider as DefaultThemeProvider } from '../styleEngine'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { validateThemeComponents } from '@gild-ui/core/catalog'
import { createTheme, type Register, type ThemeDefaults } from '@gild-ui/core/theme'
import { warnAboutMissingColors } from '@gild-ui/core/internal'

interface ThemeProviderOwnProps<T> {
  children?: ReactNode
  /**
   * The active theme. Bring one theme, or as many as you like - switching
   * between them is your state, not the provider's. Defaults to the built-in
   * `darkTheme`.
   */
  theme?: T & Exact<T, Theme>
  /**
   * Optional component default token/variant keys, merged into the theme
   * (e.g. `{ size: 'compact' }` makes every sized component default to your key).
   * Two objects with the same contents give the same theme, so an inline literal is fine.
   */
  defaults?: ThemeDefaults
  /**
   * The app's own element holds the theme: the provider renders no element, no class and no rule, and the
   * app puts `themeClass(theme)` (of `@gild-ui/react`) on an ancestor, usually `<html>`. The theme still
   * reaches the components below. Without it the outermost provider declares its theme on `:root`, and
   * renders no element either. Web only: a phone accepts it and ignores it.
   */
  isRoot?: boolean
}

/** The props once the app registers its themes: it has no built-in theme to fall back to, so `theme` is required. */
interface RegisteredThemeProviderProps<T> {
  children?: ReactNode
  /** The active theme: one of the registered themes. Switching between them is your state, not the provider's. */
  theme: T & Exact<T, Theme>
  /**
   * Optional component default token/variant keys, merged into the theme
   * (e.g. `{ size: 'compact' }` makes every sized component default to your key).
   * Two objects with the same contents give the same theme, so an inline literal is fine.
   */
  defaults?: ThemeDefaults
  /**
   * The app's own element holds the theme: the provider renders no element, no class and no rule, and the
   * app puts `themeClass(theme)` (of `@gild-ui/react`) on an ancestor, usually `<html>`. The theme still
   * reaches the components below. Without it the outermost provider declares its theme on `:root`, and
   * renders no element either. Web only: a phone accepts it and ignores it.
   */
  isRoot?: boolean
}

export type ThemeProviderProps<T = Theme> = Register extends { themes: unknown }
  ? RegisteredThemeProviderProps<T>
  : ThemeProviderOwnProps<T>

/**
 * The props given several named themes (`themes`, `defineThemes`'s result): the page shows one of them,
 * `useSwitchTheme` switches it and `ThemeScript` applies the stored choice before the first paint.
 */
export interface ThemeSetProviderProps<Themes extends NamedThemes> extends ThemeSetOptions<Themes> {
  children?: ReactNode
}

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

// One derived theme for each theme and `defaults`: the engine sees the same object on every
// render, on a server too, where `useMemo` keeps nothing between renders. A theme that needs
// nothing added is its own derived theme, so the theme the app gave
// `configure` is the very object its provider gives the engine (a copy of it makes the engine merge
// the two again on every render).
const withDefaults = derivedBy((theme: Theme, defaults: ThemeDefaults) => {
  if (defaults !== noDefaults) return createTheme(theme, { defaults })
  return 'up' in theme.breakpoints ? theme : createTheme(theme, {})
})

// The same for each theme of a set: one record for each record of themes and `defaults`.
const allWithDefaults = derivedBy(
  (themes: Readonly<Record<string, Theme>>, defaults: ThemeDefaults): Record<string, Theme> =>
    Object.fromEntries(
      Object.entries(themes).map(([name, theme]) => [name, withDefaults(theme, defaults)])
    )
)

// The build tool of the app replaces this, so a production build drops the check below; a program
// that compiles this source without Node's types still knows the name.
declare const process: { env: { NODE_ENV?: string } }

// Development only: the active theme's `components` are checked against the catalog, each
// distinct problem is warned about once, and a `components` object is checked once however many
// themes share it.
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

// Development only, once: `configure` never gave the engine a theme, so the page renders with the
// engine's own defaults.
let checkedConfigured = false
const warnAboutUnconfigured = () => {
  if (checkedConfigured) return
  checkedConfigured = true
  if (getEngine().givenTheme) return
  console.warn(
    '[gild-ui] configure(...) was never called: call it once, in the setup module of your app, with your default theme (configure({ serverTheme: themes.light })).'
  )
}

// The server never knows which theme the browser chose, so the outermost provider renders the
// app's default theme (the `serverTheme` given to `configure`) on the server and while the browser hydrates
// (the same HTML, no mismatch), and the theme it was given right after: the browser corrects the
// page once. A provider inside another one renders its own theme at all times.
const Nesting = createContext(false)
const subscribeNever = () => () => {}
const useServedTheme = () => {
  const nested = useContext(Nesting)
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  )
  return nested || hydrated ? undefined : getEngine().givenTheme
}

/**
 * The theme of the subtree: one theme (`theme`), or several named ones (`themes`), of which the page shows
 * the one chosen. With `themes` the outermost provider is the switch of the page (`useSwitchTheme()`); every
 * theme is on the page as CSS, so a switch renders no styled component again.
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
    warnAboutUnconfigured()
  }
  const served = useServedTheme()
  const derivedDefaults = defaults ? sameDefaults(defaults) : noDefaults
  // With themes, every theme is on the page and the engine shows the chosen one: the served theme is
  // its default, which the server renders and the browser hydrates on.
  const provider = themes ? (
    <DefaultThemeProvider
      {...set}
      themes={allWithDefaults(themes, derivedDefaults)}
      theme={theme as string | undefined}
      colorSchemes={colorSchemesOf(themes, colorSchemes)}
    >
      {children}
    </DefaultThemeProvider>
  ) : (
    <DefaultThemeProvider
      theme={withDefaults(served ?? given ?? darkTheme, derivedDefaults)}
      isRoot={isRoot}
    >
      {children}
    </DefaultThemeProvider>
  )
  return <Nesting.Provider value>{provider}</Nesting.Provider>
}
