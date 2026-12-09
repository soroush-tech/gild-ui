import type { CSSObject as EngineCSSObject, ThemeRefs } from '@umber-style/core'
import { darkTheme as coreDarkTheme } from '@gild-ui/core/theme'
// `theme.components` is typed by the components of the package that compiles these sources: the
// subpath import `#theme-components` is that package's map (`src/theme/components.ts` of
// `@gild-ui/react`, `src/themeComponents.ts` of `@gild-ui/vue`), set by the `paths` of its
// `tsconfig.json` and the `alias` of its `tsdown.config.ts`. This package's own (`imports` in its
// `package.json`) takes any component, for a program that compiles these sources with no map of its own.
import type { ThemeComponents } from '#theme-components'

export type { ThemeComponents }
import type { BaseThemeModes, DeepPartial, OpenScale, Register } from '@gild-ui/core/theme'
import type { ThemeShape as CoreThemeShape } from '@gild-ui/core/internal'

/** Design-system's own style-object shape - the engine stays an internal implementation detail. */
export type CSSObject = EngineCSSObject

/**
 * A style contributed from `theme.components` - a plain CSS object, or a
 * callback receiving the theme and the styled root's resolved props
 * (`ownerState`) for conditional styling. The theme is the shape the themes are built in: the
 * callbacks are part of the registered themes, so they cannot be typed by them.
 */
export type ComponentStyle<OwnerState> =
  | CSSObject
  | ((args: { theme: ThemeShape; ownerState: OwnerState }) => CSSObject)

/**
 * The owner-state fields whose types the registered themes widen: the colors, sizes, spacing keys
 * and looks they add.
 */
type DerivedFields = 'color' | 'size' | 'variant' | 'mb' | 'marginThreshold'

// A union holding a string literal, so a look written as `'pill'` keeps its literal type (an open
// `unknown` would widen it to `string`), and the registered themes can name it.
type OpenValue = '' | (string & {}) | number | boolean | null | object

/**
 * The owner state as the theme's own `components` are checked against it. Once themes are
 * registered, the derived fields are left open: a type that reads the registered themes cannot be
 * checked while those themes are being written (it would read itself). A misspelt value is checked
 * where it is used (a component's props), and in development by the validator `ThemeProvider` runs.
 * Every other field keeps its type.
 */
type OwnerKeys<OwnerState> = keyof Register extends never
  ? Partial<OwnerState>
  : { [K in keyof OwnerState]?: K extends DerivedFields ? OpenValue : OwnerState[K] }

/** One theme-contributed variant: applied when every key in `props` matches the render props. */
export interface ComponentVariant<OwnerState> {
  props: OwnerKeys<OwnerState>
  style: ComponentStyle<OwnerState>
}

/** Per-component customization: default prop values, per-slot CSS, extra variants. */
export interface ComponentConfig<
  OwnerState = Record<string, unknown>,
  Slot extends string = 'root',
> {
  /** Default prop values - explicit props and group context always win. */
  defaultProps?: OwnerKeys<OwnerState>
  /** Per-slot CSS merged after the component's own styles (theme wins). */
  styleOverrides?: Partial<Record<Slot, ComponentStyle<OwnerState>>>
  /** Extra variants matched by props. */
  variants?: ReadonlyArray<ComponentVariant<OwnerState>>
  /** Type only, never set: names the owner state, for `useDefaultProps` to type what it hands back. */
  readonly $owner?: OwnerState
}

/** The core's shape, with the typing of `theme.components` that the libraries and the app add: what a theme is built in. */
export interface ThemeShape extends CoreThemeShape {
  /** Optional per-component customization - see `ThemeComponents`. */
  components?: OpenScale<ThemeComponents>
}

/** The app's theme: the one it registered (see `Register` in the core), or this package's `ThemeShape` when it registered none. */
export type Theme = Register extends { themes: infer T } ? T[keyof T] : ThemeShape

/** This package's `ThemeShape` under a name no other interface of the engine's modules has: the bridge extends the engine's `Theme` from it. */
export type GildTheme = ThemeShape

/**
 * The parts of the theme that a style function reads as they are: those `baseTheme` marks with `asIs`,
 * read from the base theme itself (`BaseThemeModes`), since the `Theme` type does not carry them - so
 * the marks are said once, in the theme. Optional, as a theme's own `$modes` is. The bridge adds it to
 * the engine's `Theme` too, so `Global`, `StyleSheet.create` and `keyframes` hand out this type.
 */
export interface StyleThemeModes {
  readonly $modes?: BaseThemeModes
}

/**
 * What the bridges (`src/theme/bridge.ts` of `@gild-ui/react`, `src/bridge.ts` of `@gild-ui/vue`) give the engine's
 * `Theme`: the built-in theme while the app registers no themes - once it does, the registered shape is
 * the one base of the engine's `Theme`. Either way the theme carries the modes of the library's raw
 * parts (`StyleThemeModes`), so what `Global`, `StyleSheet.create` and `keyframes` hand a function is
 * `StyleTheme`, as the theme is at run time.
 */
export type GildFallback = Register extends { themes: unknown }
  ? Record<never, never>
  : GildTheme & StyleThemeModes

/** What the bridges give the engine's `Register`: the themes the app registers in Gild UI, each with the modes of the raw parts. */
export type GildEngineRegister = Register extends { themes: infer Themes }
  ? { themes: { [Name in keyof Themes]: Themes[Name] & StyleThemeModes } }
  : Record<never, never>

type GildStyleThemes = Register extends { themes: infer Themes }
  ? { themes: Themes }
  : Record<never, never>

/**
 * What the bridges give the `Register` of `@soroush.tech/styled-system`: the style props read the
 * same registered themes, so an app writes the one registration in Gild UI and nothing else. Without
 * registered themes the props keep their loose types. The default mode is strict for every scale but
 * `sizes`, which keeps taking lengths (`width="320px"`); an app overrides any of it with its own
 * `values` in the engine's `Register`.
 */
export interface GildStyleRegister extends GildStyleThemes {
  defaultValues: {
    space: 'strict'
    sizes: 'wide'
    colors: 'strict'
    fontSizes: 'strict'
    fontWeights: 'strict'
    lineHeights: 'strict'
    letterSpacings: 'strict'
    fonts: 'strict'
    borders: 'strict'
    borderStyles: 'strict'
    borderWidths: 'strict'
    radii: 'strict'
    shadows: 'strict'
    zIndices: 'strict'
  }
}

/**
 * The theme a style function is given (`styled`, `StyleSheet.create`, `keyframes`, `Global`): each token
 * is the CSS variable that holds it, and the parts that are not CSS values (`sizes`, `typography`,
 * `layout`, `transitions`, `breakpoints`, `components`, `defaults`) are what they are.
 */
export type StyleTheme = ThemeRefs<Theme & StyleThemeModes>

/** Sparse theme patch accepted by `createTheme` and `ThemeProvider`'s `themes` prop. */
export type ThemeOverride = DeepPartial<ThemeShape>

/**
 * The core's dark theme, typed as this package's `ThemeShape` - the same object: the theme of
 * whatever has no theme of its own. `createTheme(darkTheme, ...)` then accepts and returns
 * `theme.components` too.
 */
export const darkTheme: ThemeShape = coreDarkTheme
