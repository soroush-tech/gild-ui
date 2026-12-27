import type { Register, ThemeDefaults } from '@gild-ui/core/theme'
import type { Exact, ProviderTheme } from './exact'
import type { Theme } from './themes'

/**
 * The themes of a provider that has several, one for each name: what `defineThemes` returns. The type
 * parameter of the provider's form given `themes` only asks for an object (each theme is checked by
 * `ThemeSetOptions`), so `typeof ThemeProvider<T>` names its form given one theme, as before.
 */
export type NamedThemes = object

/** The names of a set of themes. */
export type ThemeName<Themes> = keyof Themes & string

/**
 * The themes `useSwitchTheme` names by default: the registered ones (`Register`'s `themes`), so `setTheme`
 * takes their names; any name while the app registers none.
 */
export type RegisteredThemes = Register extends { themes: infer Themes extends object }
  ? Themes
  : Record<string, unknown>

/**
 * What `useSwitchTheme` returns in React: the chosen name (undefined on a server and while the page
 * hydrates, `'system'` while the switch follows the system's colour scheme) and the function that chooses
 * another, or `'system'` to follow the system again.
 */
export type SwitchTheme<Themes = RegisteredThemes> = readonly [
  name: ThemeName<Themes> | 'system' | undefined,
  setTheme: (name: ThemeName<Themes> | 'system') => void,
]

/** The colour scheme of a theme. */
type Scheme = 'light' | 'dark'

/**
 * The props of `ThemeProvider` given several named themes, shared by every platform package (React adds
 * `children`, Vue has a default slot). `Themes` is inferred from `themes`; `defaultTheme`, `theme`,
 * `colorSchemes` and `system` take its names only.
 */
export interface ThemeSetOptions<Themes extends NamedThemes> {
  /**
   * One theme for each name (`defineThemes({ light, dark }, components)`), each checked as `theme` is. A
   * name is letters, digits, underscores and hyphens, and none is `system`.
   */
  themes: Themes & {
    readonly [K in keyof Themes]: K extends 'system'
      ? never
      : ProviderTheme & Exact<Themes[K], Theme>
  }
  /**
   * The name shown while nothing is chosen, or `'system'` to follow the system's colour scheme. The
   * outermost provider may leave it out: it is `'system'` when `system` is given, else the first name of
   * `themes`. Required on a provider with a `switchKey`; a provider inside another one with themes takes
   * the default of the switch above.
   */
  defaultTheme?: NoInfer<ThemeName<Themes>> | 'system'
  /** The name to show: the provider then follows this prop, not its switch. */
  theme?: NoInfer<ThemeName<Themes>>
  /**
   * A provider inside another one only: a key, unique in the app, that gives it a switch of its own, which
   * `useSwitchTheme(switchKey)` reads and sets. Without one it follows the switch above.
   */
  switchKey?: string
  /**
   * The colour scheme of each name. Each theme's own `colorScheme` by default: give it where a name shows
   * another scheme than its theme says.
   */
  colorSchemes?: { readonly [K in NoInfer<ThemeName<Themes>>]?: Scheme }
  /**
   * Turns on following the system's colour scheme: `true` for the themes named `light` and `dark`, or the
   * two names that a light and a dark preference pick. Left out, the system is followed only with
   * `defaultTheme="system"`, and a provider inside another one takes it from the switch above.
   */
  system?:
    | boolean
    | { readonly light: NoInfer<ThemeName<Themes>>; readonly dark: NoInfer<ThemeName<Themes>> }
  /** The attribute of `<html>` (or of the provider's element, with a `switchKey`) that holds the name. Default `data-theme`. */
  attribute?: `data-${string}`
  /** The `localStorage` key of the stored choice. Default `umber-theme` (`umber-theme:<switchKey>` with a `switchKey`). */
  storageKey?: string
  /**
   * Optional component default token/variant keys, merged into every theme of the set
   * (e.g. `{ size: 'compact' }` makes every sized component default to your key).
   */
  defaults?: ThemeDefaults
}

/** What `ThemeProvider` given one theme takes on every platform, besides the theme and `defaults`. */
export interface ThemeProviderRootProps {
  /**
   * The app's own element holds the theme: on the web the provider renders no element, no class and no
   * rule, and the app puts `themeClass(theme)` (of the same package) on an ancestor, usually `<html>`. The
   * theme still reaches the components below. Without it the outermost provider declares its theme on
   * `:root`, and renders no element either. A phone accepts it and ignores it.
   */
  isRoot?: boolean
}

/**
 * What a platform's `ThemeProvider` reads of its props, given one theme (`theme`) or several named ones
 * (`themes`, and `theme` the name to show), with what every platform's takes besides (React adds `children`).
 */
export type ThemeProviderGivenProps = Omit<
  ThemeSetOptions<Readonly<Record<string, Theme>>>,
  'theme' | 'themes'
> &
  ThemeProviderRootProps & {
    theme?: Theme | string
    themes?: Readonly<Record<string, Theme>>
  }

/**
 * The colour scheme of each name of a set: what each theme says (`colorScheme`), the given ones winning. A
 * nested provider that swaps the names (`{ light: dark, dark: light }`) so declares the scheme of what it
 * shows, and `whenScheme` matches a name of the app's own (`brand`) by its theme.
 */
export function colorSchemesOf(
  themes: Readonly<Record<string, object>>,
  given: Readonly<Record<string, Scheme | undefined>> | undefined
): Record<string, Scheme> {
  const schemes: Record<string, Scheme> = {}
  for (const [name, theme] of Object.entries(themes)) {
    const scheme = given?.[name] ?? Reflect.get(theme, 'colorScheme')
    if (scheme === 'light' || scheme === 'dark') schemes[name] = scheme
  }
  return schemes
}
