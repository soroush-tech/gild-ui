import type { ReactElement, ReactNode } from 'react'
import { derivedBy } from './derivedTheme'
import { ThemeProvider as DefaultThemeProvider } from '../styleEngine'
import { baseTheme, type AppTheme, type Theme } from './themes'
import { validateThemeComponents } from '@gild-ui/core/catalog'
import {
  createTheme,
  getDefaultTheme,
  type Register,
  type ThemeDefaults,
} from '@gild-ui/core/theme'

/**
 * Once themes are registered, `T` may have no key the registered themes lack, at any depth: each
 * extra key is typed `never`, so the error names it. `components` is the one shared value, which
 * `defineThemes` already checked.
 */
type Exact<T, Shape> = keyof Register extends never ? unknown : Same<T, Shape>
type Same<T, Shape> = T extends
  | readonly unknown[]
  | ((...args: never[]) => unknown)
  | string
  | number
  | boolean
  | null
  | undefined
  ? T
  : {
      [K in keyof T]: K extends 'components'
        ? T[K]
        : K extends keyof Shape
          ? Same<T[K], NonNullable<Shape[K]>>
          : never
    }

interface ThemeProviderOwnProps<T> {
  children?: ReactNode
  /**
   * The active theme. Bring one theme, or as many as you like - switching
   * between them is your state, not the provider's. Defaults to the built-in
   * `baseTheme`.
   */
  theme?: T & Exact<T, AppTheme>
  /**
   * Optional component default token/variant keys, merged into the theme
   * (e.g. `{ size: 'compact' }` makes every sized component default to your key).
   * Two objects with the same contents give the same theme, so an inline literal is fine.
   */
  defaults?: ThemeDefaults
}

/** The props once the app registers its themes: it has no built-in theme to fall back to, so `theme` is required. */
interface RegisteredThemeProviderProps<T> {
  children?: ReactNode
  /** The active theme: one of the registered themes. Switching between them is your state, not the provider's. */
  theme: T & Exact<T, AppTheme>
  /**
   * Optional component default token/variant keys, merged into the theme
   * (e.g. `{ size: 'compact' }` makes every sized component default to your key).
   * Two objects with the same contents give the same theme, so an inline literal is fine.
   */
  defaults?: ThemeDefaults
}

export type ThemeProviderProps<T = Theme> = Register extends { themes: unknown }
  ? RegisteredThemeProviderProps<T>
  : ThemeProviderOwnProps<T>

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
// nothing added is its own derived theme, so the theme the app registered with
// default theme `defineThemes` recorded is the very object its provider gives the engine (a copy of
// it makes the engine merge the two again on every render).
const withDefaults = derivedBy((theme: Theme, defaults: ThemeDefaults) => {
  if (defaults !== noDefaults) return createTheme(theme, { defaults })
  return 'up' in theme.breakpoints ? theme : createTheme(theme, {})
})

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

// Development only, once: a provider given a theme of the app's own while `defineThemes` never
// recorded a default theme, so a server component (it has no provider above it) renders with the
// built-in theme and not the app's.
let warnedUndefined = false
const warnAboutUndefined = (theme: Theme | undefined) => {
  if (warnedUndefined || theme === undefined || theme === baseTheme || getDefaultTheme()) return
  warnedUndefined = true
  console.warn(
    '[soroush] ThemeProvider was given a theme, but defineThemes was never called: server components render with the built-in theme. Define your themes with defineThemes(...) in your theme module.'
  )
}

export function ThemeProvider<T extends Theme = Theme>(
  props: Readonly<ThemeProviderProps<T>>
): ReactElement
export function ThemeProvider<T extends Theme = Theme>({
  children,
  theme,
  defaults,
}: Readonly<ThemeProviderOwnProps<T>>) {
  if (process.env.NODE_ENV !== 'production') {
    warnAboutComponents(theme?.components)
    warnAboutUndefined(theme)
  }
  return (
    <DefaultThemeProvider
      theme={withDefaults(theme ?? baseTheme, defaults ? sameDefaults(defaults) : noDefaults)}
    >
      {children}
    </DefaultThemeProvider>
  )
}
