import type { BreakpointHelpers } from '../breakpoints'
import type { ThemeShape } from './shape'

/**
 * The app's themes, named once, for every platform. An app registers the type of its `defineThemes`
 * result, and the types of every library that reads it - React, React Native, Vue - follow:
 *
 *   export const themes = defineThemes({ light, dark }, components)
 *   declare module '@gild-ui/core/theme' { interface Register { themes: typeof themes } }
 *
 * The block holds no key of its own: what the theme VALUES add - a palette color, a size, a look in
 * `components.X.variants` - is what the types accept.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- open on purpose: the app registers its themes
export interface Register {}

/**
 * The app's theme: the shape the registered themes share (`defineThemes` makes every theme have the
 * same keys), with the one `components` value - every key the themes add is in it, with no
 * declaration of its own. `ThemeShape`, the tokens Gild UI knows, when the app registers none.
 */
export type Theme = Register extends { themes: infer T } ? T[keyof T] : ThemeShape

/** A palette color of `theme.palette`. */
export type ThemeColor = keyof Theme['palette']
/** A size step of `theme.sizes`. */
export type ThemeSize = keyof Theme['sizes']
/** A `theme.space` key. */
export type ThemeSpaceKey = keyof Theme['space']
/** A breakpoint name of `theme.breakpoints`. */
export type ThemeBreakpoint = Exclude<keyof Theme['breakpoints'], keyof BreakpointHelpers>
/** A typography variant of `theme.typography`. */
export type ThemeTypography = keyof Theme['typography']

/**
 * The values of `props[Prop]` over the variants the registered theme defines for component `Name`
 * (`VariantOf<'Tabs'>` is `'pill'` when the theme has `variants: [{ props: { variant: 'pill' }, ... }]`).
 * Only literal values count; `never` when nothing is registered.
 */
export type VariantOf<Name extends string, Prop extends string = 'variant'> = [
  RegisteredComponents,
] extends [never]
  ? never
  : Name extends keyof RegisteredComponents
    ? RegisteredComponents[Name] extends { variants: ReadonlyArray<infer V> }
      ? V extends { props: { [P in Prop]: infer X } }
        ? string extends X
          ? never
          : X
        : never
      : never
    : never

type RegisteredComponents = Register extends { themes: infer T }
  ? T[keyof T] extends { components: infer C }
    ? C
    : never
  : never

type Leaf = string | number | boolean | bigint | symbol | null | undefined
type KeysOf<T> = T extends Leaf | readonly unknown[] | ((...args: never[]) => unknown)
  ? unknown
  : { [K in keyof T]: KeysOf<T[K]> }

/**
 * What every theme of an app must have: the keys of the registered theme, at every depth (each
 * palette color, each size, each token), with any values. `components` is left out - its looks are
 * checked by `LooksOf`. Use it as `{ light, dark } satisfies Record<string, ThemeFor>`.
 */
export type ThemeFor<R = Theme> = KeysOf<Omit<R, 'components'>> & { components?: unknown }

/** Every `[component, prop, value]` look a theme defines in `components.<Name>.variants[].props`, as `'Tabs.variant.pill'`. */
export type LooksOf<T> = T extends { components: infer C }
  ? {
      [N in keyof C & string]: C[N] extends { variants: ReadonlyArray<infer V> }
        ? V extends { props: infer P }
          ? { [K in keyof P & string]: P[K] extends string ? `${N}.${K}.${P[K]}` : never }[keyof P &
              string]
          : never
        : never
    }[keyof C & string]
  : never
