import '../bridge'
import { defineComponent, h } from 'vue'
import { ThemeProvider as EngineThemeProvider } from '@umber-style/vue'
import { createTheme, type Register, type ThemeDefaults } from '@gild-ui/core/theme'
import { derivedBy } from '../../../react/src/theme/derivedTheme'
import { baseTheme, type AppTheme, type Theme } from '../../../react/src/theme/themes'

/** What the provider takes: `theme` is optional until the app registers its themes, which have no built-in theme to fall back to. */
export type ThemeProviderProps = Register extends { themes: unknown }
  ? { theme: AppTheme; defaults?: ThemeDefaults }
  : { theme?: Theme; defaults?: ThemeDefaults }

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
 * The theme of the subtree, with the props of `ThemeProvider` of `@gild-ui/react`: `theme`, `defaults`
 * and the content as the default slot. A provider inside another one renders a wrapper element, which
 * takes `class` and `as`; the outermost one renders none and declares its theme on `:root`.
 */
export const ThemeProvider = defineComponent(
  (props: ThemeProviderProps, { attrs, slots }) =>
    () =>
      h(
        EngineThemeProvider,
        {
          ...attrs,
          theme: withDefaults(
            props.theme ?? baseTheme,
            props.defaults ? sameDefaults(props.defaults) : noDefaults
          ),
        },
        slots
      ),
  { name: 'ThemeProvider', inheritAttrs: false, props: { theme: null, defaults: null } }
)
