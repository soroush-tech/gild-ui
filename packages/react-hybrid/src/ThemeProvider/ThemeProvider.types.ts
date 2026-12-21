import type { ReactNode } from 'react'
import type { Register, ThemeDefaults } from '@gild-ui/core/theme'
import type { Exact } from '@gild-ui/shared/theme/exact'
import type { NamedThemes, ThemeSetOptions } from '@gild-ui/shared/theme/themeSet'
import type { Theme } from '@gild-ui/shared/theme/themes'

// The props of `@gild-ui/react`'s provider, declared again: the web declares them in its component file,
// which this package may not import. `type-tests/sameApi.ts` holds the two equal.

/** The props while the app registers no themes: `theme` falls back to the built-in `darkTheme`. */
export interface ThemeProviderOwnProps<T> {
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
   * The app's own element holds the theme: on the web the provider renders no element, no class and no
   * rule, and the app puts `themeClass(theme)` (of `@gild-ui/react-hybrid`) on an ancestor, usually
   * `<html>`. The theme still reaches the components below. Without it the outermost provider declares its
   * theme on `:root`, and renders no element either. A phone accepts it and ignores it.
   */
  isRoot?: boolean
}

/** The props once the app registers its themes: it has no built-in theme to fall back to, so `theme` is required. */
export interface RegisteredThemeProviderProps<T> {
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
   * The app's own element holds the theme: on the web the provider renders no element, no class and no
   * rule, and the app puts `themeClass(theme)` (of `@gild-ui/react-hybrid`) on an ancestor, usually
   * `<html>`. The theme still reaches the components below. Without it the outermost provider declares its
   * theme on `:root`, and renders no element either. A phone accepts it and ignores it.
   */
  isRoot?: boolean
}

/** The props of `ThemeProvider`. */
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
