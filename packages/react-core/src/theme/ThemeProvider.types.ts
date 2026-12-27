import type { ReactNode } from 'react'
import type { Exact } from '@gild-ui/shared/theme/exact'
import type {
  NamedThemes,
  ThemeProviderRootProps,
  ThemeSetOptions,
} from '@gild-ui/shared/theme/themeSet'
import type { Theme } from '@gild-ui/shared/theme/themes'
import type { Register, ThemeDefaults } from '@gild-ui/core/theme'

interface ThemeProviderOwnProps<T> extends ThemeProviderRootProps {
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
}

/** The props once the app registers its themes: it has no built-in theme to fall back to, so `theme` is required. */
interface RegisteredThemeProviderProps<T> extends ThemeProviderRootProps {
  children?: ReactNode
  /** The active theme: one of the registered themes. Switching between them is your state, not the provider's. */
  theme: T & Exact<T, Theme>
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

/**
 * The props given several named themes (`themes`, `defineThemes`'s result): the page shows one of them,
 * `useSwitchTheme` switches it and `ThemeScript` applies the stored choice before the first paint.
 */
export interface ThemeSetProviderProps<Themes extends NamedThemes> extends ThemeSetOptions<Themes> {
  children?: ReactNode
}
