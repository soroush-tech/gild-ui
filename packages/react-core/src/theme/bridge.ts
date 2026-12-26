import type {
  GildEngineRegister,
  GildFallback,
  GildStyleRegister,
} from '@gild-ui/shared/theme/themes'

// The bridge to the web's engine: this package fills the engine's two registries (an augmentation of the
// React binding, which exports them), here and nowhere else. `styleEngine.ts` takes it as `#bridge`, which
// `@gild-ui/react-native` answers with its own bridge, so its declarations augment no binding of the web.
// `Register` is the themes an app registers once, in Gild UI (`Register` of `@gild-ui/core/theme`),
// which the engine reads to type `useTheme`, `withTheme`, `StyleSheet`, `styled`, `Global` and
// `ThemeProvider`; `Theme` is what the engine falls back to when the app registers none (the
// built-in theme). The names are not `Register` or `Theme`, which the block declares and would shadow.
// What each registry is given is in `themes.ts`, shared with the bridge of `@gild-ui/vue`.
declare module '@umber-style/react' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildEngineRegister {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Theme extends GildFallback {}
}

// The style props of `@soroush.tech/styled-system` read the same registered themes: its `Register`
// extends `GildStyleRegister`, so an app writes the one registration in Gild UI and nothing else.
declare module '@soroush.tech/styled-system' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildStyleRegister {}
}
