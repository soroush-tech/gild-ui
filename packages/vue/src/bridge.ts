import type * as GildCore from '@gild-ui/core/theme'
import type { GildTheme, StyleThemeModes } from '../../react/src/theme/themes'

// The bridge to the binding for Vue, as `theme/bridge.ts` of `@gild-ui/react` is to the web's: the
// binding reads the registered themes of Gild UI (`Register` of `@gild-ui/core/theme`) to type
// `useTheme`, `ThemeProvider` and `StyleSheet`, and `Theme` is what it falls back to when the app
// registers none (the built-in theme). Either way the theme carries the modes of the library's raw
// parts, so what `Global`, `StyleSheet.create` and `keyframes` hand a function is `StyleTheme`.
type GildFallback = GildCore.Register extends { themes: unknown }
  ? Record<never, never>
  : GildTheme & StyleThemeModes

type GildEngineRegister = GildCore.Register extends { themes: infer Themes }
  ? { themes: { [Name in keyof Themes]: Themes[Name] & StyleThemeModes } }
  : Record<never, never>

declare module '@umber-style/core' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildEngineRegister {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Theme extends GildFallback {}
}

// The style props of `@soroush.tech/styled-system` read the same registered themes, as they do for
// the web's components: strict for every scale but `sizes`, which keeps taking lengths.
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
