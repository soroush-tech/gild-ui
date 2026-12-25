import { withBreakpointHelpers } from '../breakpoints'
import { deepMerge } from '../utils/deepMerge'
import type { ThemeColors, ThemeShape, ThemeStructure } from './shape'

/**
 * Recursive partial of a theme shape. Plain objects recurse; arrays and
 * functions are replaced wholesale by `createTheme`, so they stay intact here.
 */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[]
    ? T[K]
    : T[K] extends (...args: never[]) => unknown
      ? T[K]
      : T[K] extends object
        ? DeepPartial<T[K]>
        : T[K]
}

/** Sparse theme patch accepted by `createTheme` and `ThemeProvider`'s `themes` prop. */
export type ThemeOverride = DeepPartial<ThemeShape>

/** The scales an override may add keys to: `palette.brand`, `sizes.xl`, `background.tertiary`. */
type OpenScales =
  | 'palette'
  | 'sizes'
  | 'background'
  | 'text'
  | 'border'
  | 'radii'
  | 'fonts'
  | 'space'

type ComponentsBelongToDefineThemes =
  'components are not set by createTheme: pass them to defineThemes(themes, components)'

/**
 * What `createTheme` accepts as overrides (`O` is the overrides themselves): `DeepPartial<T>`,
 * except that
 * - a scale in `OpenScales` accepts keys `T` lacks, each with a whole entry of the scale's own shape
 *   (a new palette color needs `main`, `light`, `dark` and `contrastText`) - and a misspelt key of
 *   the scale is such a new key, which only a registered theme's use of it can reveal;
 * - `components` is not accepted: a theme's component looks are set once for all themes, by
 *   `defineThemes(themes, components)`.
 */
export type ThemeOverrides<T, O = T> = {
  [K in keyof T as K extends 'components' ? never : K]?: K extends OpenScales
    ? DeepPartial<T[K]> & {
        [P in Exclude<keyof (K extends keyof O ? O[K] : never), keyof T[K]>]: T[K][keyof T[K]]
      }
    : T[K] extends readonly unknown[]
      ? Readonly<T[K]>
      : T[K] extends (...args: never[]) => unknown
        ? T[K]
        : T[K] extends object
          ? DeepPartial<T[K]>
          : T[K]
} & { components?: ComponentsBelongToDefineThemes }

type Primitive = string | number | boolean | bigint | symbol | null | undefined
type WidenLeaf<V> = V extends string
  ? string
  : V extends number
    ? number
    : V extends boolean
      ? boolean
      : V
// A key an override adds: its literals widen, arrays (variants) stay exact.
type Added<O> = O extends Primitive
  ? WidenLeaf<O>
  : O extends readonly unknown[] | ((...args: never[]) => unknown)
    ? O
    : { -readonly [K in keyof O]: Added<O[K]> }
type Flat<T> = { [K in keyof T]: T[K] } & {}
/**
 * The type of the theme `createTheme` builds: `T`, with the overrides merged in the way the runtime
 * merges them. A key the overrides add (`palette.brand`) joins the type; a value the overrides set
 * on an existing key keeps `T`'s type.
 */
export type ThemeMerge<T, O> = T extends Primitive
  ? T
  : T extends readonly unknown[] | ((...args: never[]) => unknown)
    ? T
    : Flat<
        { [K in keyof T as K extends keyof O ? never : K]: T[K] } & {
          [K in keyof T & keyof O]-?: ThemeMerge<NonNullable<T[K]>, NonNullable<O[K]>>
        } & { [K in Exclude<keyof O, keyof T | 'components'>]: Added<O[K]> }
      >

/** `T` with its colors: `T` itself when it has them, else `T` with the color tokens a theme has. */
type WithColors<T> = T extends ThemeColors ? T : T & ThemeColors

/**
 * The color tokens `createTheme` asks for in full: none on a theme that has its colors
 * (`lightTheme`, `darkTheme`), every color group on one that has none (`baseTheme`) - a group left
 * out is an error that names it. Arrays are read-only here, as a `const` argument writes them.
 */
type ColorsToSet<T> = T extends ThemeColors
  ? unknown
  : {
      [K in keyof ThemeColors]-?: ThemeColors[K] extends readonly unknown[]
        ? Readonly<ThemeColors[K]>
        : ThemeColors[K]
    }

/**
 * Builds a theme by deep-merging sparse `overrides` onto `base`.
 *
 * - On a theme with colors (`lightTheme`, `darkTheme`) any part may be set. On `baseTheme`, which has
 *   none, every color group must be set in full (`palette` with each of its colors, `background`,
 *   `text`, `border`, `skeleton`, `selectionControl`, `shadow`, `shadows`, `colorScheme`, `logoFilter`,
 *   `portraitBlend`); the types name a group left out.
 * - Recurses only where both sides are plain objects; arrays (`shadows`,
 *   `fontSizes`) and functions replace wholesale.
 * - `undefined` override values are ignored - a key can be added or replaced,
 *   never removed.
 * - Neither argument is mutated; untouched branches keep referential identity.
 * - `breakpoints` gets its query helpers back, built from the merged sizes.
 * - The returned type keeps what the overrides add - see `ThemeMerge`.
 */
export const createTheme = <
  T extends ThemeStructure,
  const O extends ThemeOverrides<WithColors<T>, O> & ColorsToSet<T>,
>(
  base: T,
  overrides: O
): ThemeMerge<WithColors<T>, O> => {
  // The one assertion: the runtime merges key by key, as `ThemeMerge` describes, which the compiler
  // cannot follow through the records `deepMerge` works on.
  return withHelpers(deepMerge(base, overrides)) as ThemeMerge<WithColors<T>, O>
}

/** A scale of breakpoints as a theme sets it: sizes, with no query helpers (`up`, ...) yet. */
const isBareScale = (value: unknown): value is Record<string, string> =>
  typeof value === 'object' &&
  value !== null &&
  !('up' in value) &&
  Object.values(value).every((size) => typeof size === 'string')

/** A theme whose `breakpoints` carry the query helpers - added when a hand-built theme lacks them. */
const withHelpers = (theme: Record<string, unknown>): Record<string, unknown> =>
  isBareScale(theme.breakpoints)
    ? { ...theme, breakpoints: withBreakpointHelpers(theme.breakpoints) }
    : theme
