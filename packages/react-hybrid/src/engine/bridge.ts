import type {
  GildEngineRegister,
  GildFallback,
  GildStyleRegister,
} from '@gild-ui/shared/theme/themes'

// The one bridge to the engine, as `theme/bridge.ts` of `@gild-ui/react` is: this package fills the two
// registries of the engine's hybrid entry here and nowhere else. `Register` is the themes an app
// registers once, in Gild UI (`Register` of `@gild-ui/core/theme`); `Theme` is what the engine falls back
// to when the app registers none (the built-in theme). They are the same bases as the web's, so an app
// that installs both packages merges equal members.
declare module '@umber-style/react-hybrid' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildEngineRegister {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Theme extends GildFallback {}
}

// The style props of `@soroush.tech/styled-system` read the same registered themes.
declare module '@soroush.tech/styled-system' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildStyleRegister {}
}
