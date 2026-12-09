import type { Register } from '@gild-ui/core/theme'
import type { Theme } from './themes'

/**
 * What `ThemeProvider`'s `theme` is checked against. Once themes are registered, `T` may have no key
 * the registered themes lack, at any depth: each extra key is typed `never`, so the error names it.
 * `components` is the one shared value, which `defineThemes` already checked. While none is
 * registered, `T` may have no key the built-in theme lacks (`Unregistered`).
 */
export type Exact<T, Shape> = keyof Register extends never ? Unregistered<T, Shape> : Same<T, Shape>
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

/**
 * What `T` is inferred under: the theme, with any `components` while no themes are registered, so a
 * look only a registration makes known reaches `Unregistered`, which checks the components itself.
 */
export type ProviderTheme = keyof Register extends never
  ? Omit<Theme, 'components'> & { components?: object }
  : Theme

/** The error a theme with keys the built-in theme lacks gets while no themes are registered. */
type RegisterHint =
  "Your themes add keys the built-in theme does not have. Register them once: declare module '@gild-ui/core/theme' { interface Register { themes: typeof themes } }"

type Opaque =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly unknown[]
  | ((...args: never[]) => unknown)

/**
 * With no themes registered, the keys a theme adds are known to no component: a new top-level key,
 * a key of a scale (`palette.brand`, `sizes.xl`), a component the built-in theme has no slot for,
 * and a look its owner state lacks (`Tabs` `variant: 'pill'`) are each typed as the hint, so the
 * error tells the app to register its themes. Two levels and the looks, no deeper: a scale's entry
 * (`palette.primary.main`) is the built-in theme's type.
 */
type Unregistered<T, Shape> = {
  [K in keyof T]: K extends '$modes'
    ? unknown
    : K extends 'components'
      ? Components<NonNullable<T[K]>, NonNullable<Shape[K & keyof Shape]>>
      : K extends keyof Shape
        ? Scale<NonNullable<T[K]>, NonNullable<Shape[K]>>
        : K extends Added<T, Shape>
          ? RegisterHint
          : unknown
}

/**
 * The keys of `T` that `Shape` lacks. An index signature (`{ [name: string]: ... }`, a key computed
 * at run time) names no key, so it adds none.
 */
type Added<T, Shape> = Exclude<
  keyof T extends infer K
    ? K extends unknown
      ? string extends K
        ? never
        : number extends K
          ? never
          : symbol extends K
            ? never
            : K
      : never
    : never,
  keyof Shape
>

type Scale<T, Shape> = T extends Opaque
  ? unknown
  : [Added<T, Shape>] extends [never]
    ? unknown
    : { [K in keyof T]: K extends Added<T, Shape> ? RegisterHint : unknown }

/** The components as the built-in theme types them, with the hint on a new component or look. */
type Components<C, Known> = [Added<C, Known>] extends [never]
  ? [C] extends [Known]
    ? unknown
    : { [N in keyof C]: N extends keyof Known ? Looks<C[N], NonNullable<Known[N]>> : unknown }
  : {
      [N in keyof C]: N extends keyof Known
        ? Looks<C[N], NonNullable<Known[N]>>
        : N extends Added<C, Known>
          ? RegisterHint
          : unknown
    }

/** A component's config as the built-in theme types it, with the hint on `variants` when it adds a look. */
type Looks<Config, Known> = Config extends { variants?: ReadonlyArray<{ props: infer P }> }
  ? [NewLook<P, OwnerOf<Known>>] extends [never]
    ? Known
    : Omit<Known, 'variants'> & { variants: RegisterHint }
  : Known

/** The owner state a `ComponentConfig` names (`$owner`). */
type OwnerOf<Known> = Known extends { readonly $owner?: infer O } ? NonNullable<O> : never

/** The fields of a look's `props` whose value the component's owner state does not take. */
type NewLook<P, Owner> = P extends unknown
  ? {
      [K in keyof P]-?: K extends keyof Owner ? (P[K] extends Owner[K] ? never : K) : never
    }[keyof P]
  : never
