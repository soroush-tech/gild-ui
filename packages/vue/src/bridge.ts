import type {
  GildEngineRegister,
  GildFallback,
  GildStyleRegister,
} from '../../react/src/theme/themes'

// The bridge to the binding for Vue, as `theme/bridge.ts` of `@gild-ui/react` is to the web's, with
// the same types: the binding reads the registered themes of Gild UI (`Register` of
// `@gild-ui/core/theme`) to type `useTheme`, `ThemeProvider` and `StyleSheet`, and `Theme` is what it
// falls back to when the app registers none (the built-in theme).
declare module '@umber-style/core' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildEngineRegister {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Theme extends GildFallback {}
}

// The style props of `@soroush.tech/styled-system` read the same registered themes, as they do for
// the web's components: strict for every scale but `sizes`, which keeps taking lengths.
declare module '@soroush.tech/styled-system' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildStyleRegister {}
}
