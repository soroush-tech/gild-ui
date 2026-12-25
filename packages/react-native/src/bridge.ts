import type * as GildCore from '@gild-ui/core/theme'
import type { GildStyleRegister, GildTheme } from '@gild-ui/shared/theme/themes'

// The bridge to the binding for phones, as `theme/bridge.ts` of `@gild-ui/react-core` is to the web's,
// and the `#bridge` of react-core's sources in this package's build and tests: the binding reads the
// registered themes of Gild UI (`Register` of `@gild-ui/core/theme`) to type `useTheme`, `ThemeProvider`
// and `StyleSheet`, and `Theme` is what it falls back to when the app registers none (the built-in
// theme).
type GildFallback = GildCore.Register extends { themes: unknown } ? Record<never, never> : GildTheme

declare module '@umber-style/core' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildCore.Register {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Theme extends GildFallback {}
}

// The style props of `@soroush.tech/styled-system` read the same registered themes, as on the web: its
// `Register` extends `GildStyleRegister`, so an app writes the one registration in Gild UI.
declare module '@soroush.tech/styled-system' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildStyleRegister {}
}
