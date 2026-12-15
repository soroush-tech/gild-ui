import type {
  GildEngineRegister,
  GildFallback,
  GildStyleRegister,
} from '@gild-ui/shared/theme/themes'

// The bridge to the binding for Vue, as `theme/bridge.ts` of `@gild-ui/react` is to the web's: the
// binding reads the registered themes of Gild UI (`Register` of `@gild-ui/core/theme`) to type
// `useTheme`, `ThemeProvider` and `StyleSheet`, and `Theme` is what it falls back to when the app
// registers none (the built-in theme, its `components` typed by this package's own). `Theme` is the
// binding's own, not the core's that every binding extends: a program with the web's binding too
// keeps each fallback to its own binding.
declare module '@umber-style/vue' {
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
