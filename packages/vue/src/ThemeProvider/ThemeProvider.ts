import '../bridge'
import { defineComponent, h, type DefineSetupFnComponent, type PublicProps } from 'vue'
import { ThemeProvider as EngineThemeProvider } from '@umber-style/vue'
import { createTheme, type Register, type ThemeDefaults } from '@gild-ui/core/theme'
import { warnAboutMissingColors } from '@gild-ui/core/internal'
import { derivedBy } from '../../../react/src/theme/derivedTheme'
import type { Exact, ProviderTheme } from '../../../react/src/theme/exact'
import { darkTheme, type Theme } from '../../../react/src/theme/themes'

/**
 * What the provider takes: `theme` is optional until the app registers its themes, which have no
 * built-in theme to fall back to, and is checked as the web's is (`Exact`).
 */
export type ThemeProviderProps<T = Theme> = Register extends { themes: unknown }
  ? { theme: T & Exact<T, Theme>; defaults?: ThemeDefaults }
  : { theme?: T & Exact<T, Theme>; defaults?: ThemeDefaults }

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

/**
 * The component, generic as the web's: `theme` is inferred and checked (`Exact`). It is written out with
 * `ThemeProviderProps` by name - `defineComponent` keeps no type parameter, and the type it infers would
 * hold the props as this package is built, with no themes registered, out of reach of an app's
 * registration.
 */
type ThemeProviderComponent = new <T extends ProviderTheme = Theme>(
  props: ThemeProviderProps<T> & PublicProps
) => InstanceType<DefineSetupFnComponent<ThemeProviderProps<T>>>

/**
 * The theme of the subtree, with the props of `ThemeProvider` of `@gild-ui/react`: `theme`, `defaults`
 * and the content as the default slot. A provider inside another one renders a wrapper element, which
 * takes `class` and `as`; the outermost one renders none and declares its theme on `:root`.
 */
export const ThemeProvider = defineComponent(
  (props: ThemeProviderProps, { attrs, slots }) =>
    () => {
      // Development only: a theme that lacks a palette colour is warned about once.
      if (props.theme) warnAboutMissingColors(props.theme)
      return h(
        EngineThemeProvider,
        {
          ...attrs,
          theme: withDefaults(
            props.theme ?? darkTheme,
            props.defaults ? sameDefaults(props.defaults) : noDefaults
          ),
        },
        slots
      )
    },
  { name: 'ThemeProvider', inheritAttrs: false, props: { theme: null, defaults: null } }
) as unknown as ThemeProviderComponent
