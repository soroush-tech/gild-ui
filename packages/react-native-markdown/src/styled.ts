import type { NativeStyleObject } from '@umber-style/react-native'

// The theme customization of `styled` of `@gild-ui/react`, for the binding for phones' own `styled`: a
// root that names itself is styled by `theme.components[name]` - the `styleOverrides` of its `slot`, then
// the `variants` that match its props - after its own styles, so the theme wins:
//
//   styled(View)(ownStyle, themeStyles('Quote'))
//
// `@gild-ui/react-native` does not export `styled` yet; when it does, this file goes.

interface ComponentThemeConfig {
  styleOverrides?: Record<string, unknown>
  variants?: ReadonlyArray<{ props: Record<string, unknown>; style: unknown }>
}

// What a root renders with: its props, and the theme the binding gives a style.
const resolve = (style: unknown, props: object) =>
  typeof style === 'function'
    ? style({ theme: Reflect.get(props, 'theme'), ownerState: props })
    : style

const matches = (props: object, matcher: Record<string, unknown>) =>
  Object.entries(matcher).every(([key, value]) => Reflect.get(props, key) === value)

/** The styles `theme.components[name]` gives the `slot` of a root, merged into one: a phone takes one style from a function. */
export const themeStyles =
  (name: string, slot = 'root') =>
  (props: object): NativeStyleObject => {
    // The theme's `components` is typed by the component names the libraries add; a name is read here.
    const components: Record<string, ComponentThemeConfig | undefined> | undefined = Reflect.get(
      Reflect.get(props, 'theme'),
      'components'
    )
    const config = components?.[name]
    return Object.assign(
      {},
      resolve(config?.styleOverrides?.[slot], props),
      ...(slot === 'root' ? (config?.variants ?? []) : [])
        .filter(({ props: matcher }) => matches(props, matcher))
        .map(({ style }) => resolve(style, props))
    )
  }
