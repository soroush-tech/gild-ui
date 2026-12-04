import type * as GildCore from '@gild-ui/core/theme'
import type { GildTheme } from '../../react/src/theme/themes'

// The bridge to the binding for Vue, as `theme/bridge.ts` of `@gild-ui/react` is to the web's: the
// binding reads the registered themes of Gild UI (`Register` of `@gild-ui/core/theme`) to type
// `useTheme`, `ThemeProvider` and `StyleSheet`, and `Theme` is what it falls back to when the app
// registers none (the built-in theme).
type GildFallback = GildCore.Register extends { themes: unknown } ? Record<never, never> : GildTheme

declare module '@umber-style/core' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildCore.Register {}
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
