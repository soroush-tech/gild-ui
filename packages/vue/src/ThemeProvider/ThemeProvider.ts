import '../bridge'
import { defineComponent, h, type DefineSetupFnComponent, type PublicProps } from 'vue'
import { ThemeProvider as EngineThemeProvider } from '@umber-style/vue'
import { createTheme, type Register, type ThemeDefaults } from '@gild-ui/core/theme'
import { warnAboutMissingColors } from '@gild-ui/core/internal'
import { derivedBy } from '@gild-ui/shared/theme/derivedTheme'
import type { Exact, ProviderTheme } from '@gild-ui/shared/theme/exact'
import {
  colorSchemesOf,
  type NamedThemes,
  type ThemeSetOptions,
} from '@gild-ui/shared/theme/themeSet'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'

/** What the provider takes besides its theme, whether or not the app registers its themes. */
interface ThemeProviderOwnProps {
  defaults?: ThemeDefaults
  /**
   * The app's own element holds the theme: the provider renders no element, no class and no rule, and the
   * app puts `themeClass(theme)` (of `@gild-ui/vue`) on an ancestor, usually `<html>`. The theme still
   * reaches the components below. Without it the outermost provider declares its theme on `:root`, and
   * renders no element either.
   */
  isRoot?: boolean
}

/**
 * What the provider takes: `theme` is optional until the app registers its themes, which have no
 * built-in theme to fall back to, and is checked as the web's is (`Exact`).
 */
export type ThemeProviderProps<T = Theme> = Register extends { themes: unknown }
  ? { theme: T & Exact<T, Theme> } & ThemeProviderOwnProps
  : { theme?: T & Exact<T, Theme> } & ThemeProviderOwnProps

/**
 * What the provider takes given several named themes, as `@gild-ui/react`'s: `themes` (`defineThemes`'s
 * result), `defaultTheme`, the name to show as `theme`, `switchKey`, `colorSchemes`, `system`, `attribute`,
 * `storageKey` and `defaults`.
 */
export type ThemeSetProviderProps<Themes extends NamedThemes> = ThemeSetOptions<Themes>

const noDefaults: ThemeDefaults = {}

// The first `defaults` object of each content stands for every object of that content: a literal in a
// template is a new object each render, and the derived theme is kept by the object.
const known = new Map<string, ThemeDefaults>()
const sameDefaults = (defaults: ThemeDefaults) => {
  const key = JSON.stringify(defaults)
  const first = known.get(key)
  if (first) return first
  known.set(key, defaults)
  return defaults
}

// One derived theme for each theme and `defaults`: the engine sees the same object on every render. A
// theme that needs nothing added is its own derived theme.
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

/**
 * The component, generic as the web's: `theme` (or `themes`) is inferred and checked (`Exact`). It is
 * written out with `ThemeProviderProps` by name - `defineComponent` keeps no type parameter, and the type
 * it infers would hold the props as this package is built, with no themes registered, out of reach of an
 * app's registration.
 */
type ThemeProviderComponent = {
  new <Themes extends NamedThemes>(
    props: ThemeSetProviderProps<Themes> & PublicProps
  ): InstanceType<DefineSetupFnComponent<ThemeSetProviderProps<Themes>>>
  new <T extends ProviderTheme = Theme>(
    props: ThemeProviderProps<T> & PublicProps
  ): InstanceType<DefineSetupFnComponent<ThemeProviderProps<T>>>
}

/** What the component reads of its props, for either form. */
type GivenProps = Omit<ThemeSetOptions<Readonly<Record<string, Theme>>>, 'theme' | 'themes'> & {
  theme?: Theme | string
  themes?: Readonly<Record<string, Theme>>
  isRoot?: boolean
}

/**
 * The theme of the subtree, with the props of `ThemeProvider` of `@gild-ui/react`: `theme`, or `themes`
 * and the props of a set, `defaults` and the content as the default slot. A provider inside another one
 * renders a wrapper element, which takes `class` and `as`; the outermost one renders none and declares its
 * theme on `:root` (with `themes`, every theme of the set, keyed by the attribute `ThemeScript` sets); one
 * with `isRoot` renders none and declares nothing, for the app's `themeClass(theme)` on `<html>`.
 */
export const ThemeProvider = defineComponent(
  (props: GivenProps, { attrs, slots }) =>
    () => {
      const { theme, themes, defaults, colorSchemes, isRoot, ...set } = props
      const given = typeof theme === 'object' ? theme : undefined
      // Development only: a theme that lacks a palette colour is warned about once.
      for (const each of themes ? Object.values(themes) : [given]) {
        if (each) warnAboutMissingColors(each)
      }
      const derivedDefaults = defaults ? sameDefaults(defaults) : noDefaults
      if (themes) {
        return h(
          EngineThemeProvider,
          {
            ...attrs,
            ...set,
            theme: theme as string | undefined,
            themes: allWithDefaults(themes, derivedDefaults),
            colorSchemes: colorSchemesOf(themes, colorSchemes),
          },
          slots
        )
      }
      return h(
        EngineThemeProvider,
        { ...attrs, theme: withDefaults(given ?? darkTheme, derivedDefaults), isRoot },
        slots
      )
    },
  {
    name: 'ThemeProvider',
    inheritAttrs: false,
    props: {
      theme: null,
      themes: null,
      defaults: null,
      defaultTheme: null,
      switchKey: null,
      colorSchemes: null,
      system: null,
      attribute: null,
      storageKey: null,
      isRoot: { type: Boolean, default: false },
    },
  }
) as unknown as ThemeProviderComponent
