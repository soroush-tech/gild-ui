import type * as GildCore from '@gild-ui/core/theme'
import type { GildTheme, StyleThemeModes } from './themes'

// The one bridge to the engine: this package fills the engine's two registries (an augmentation of the React binding, which exports them), here and nowhere else.
// `Register` is the themes an app registers once, in Gild UI (`Register` of `@gild-ui/core/theme`),
// which the engine reads to type `useTheme`, `withTheme`, `StyleSheet`, `styled`, `Global` and
// `ThemeProvider`; `Theme` is what the engine falls back to when the app registers none (the
// built-in theme). The names are not `Register` or `Theme`, which the block declares and would shadow.
// The built-in theme is the fallback only while the app registers no themes: once it does, the
// registered shape is the one base of the engine's `Theme`. Either way the theme carries the modes
// of the library's raw parts (`StyleThemeModes`), so the engine's `ThemeRefs<Theme>` - what `Global`,
// `StyleSheet.create` and `keyframes` hand a function - is `StyleTheme`, as the theme is at run time.
type GildFallback = GildCore.Register extends { themes: unknown }
  ? Record<never, never>
  : GildTheme & StyleThemeModes

type GildEngineRegister = GildCore.Register extends { themes: infer Themes }
  ? { themes: { [Name in keyof Themes]: Themes[Name] & StyleThemeModes } }
  : Record<never, never>

declare module '@umber-style/react' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildEngineRegister {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Theme extends GildFallback {}
}

// The style props of `@soroush.tech/styled-system` read the same registered themes: its `Register`
// extends this, so an app writes the one registration in Gild UI and nothing else. Without
// registered themes the props keep their loose types. The default mode is strict for every scale
// but `sizes`, which keeps taking lengths (`width="320px"`); an app overrides any of it with its
// own `values` in the engine's `Register`.
type GildStyleThemes = GildCore.Register extends { themes: infer Themes }
  ? { themes: Themes }
  : Record<never, never>

interface GildStyleRegister extends GildStyleThemes {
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

declare module '@soroush.tech/styled-system' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildStyleRegister {}
}
