import type * as GildCore from '@gild-ui/core/theme'
import type { GildTheme } from './themes'

// The one bridge to the engine: this package fills the engine's two registries (an augmentation of the React binding, which exports them), here and nowhere else.
// `Register` is the themes an app registers once, in Gild UI (`Register` of `@gild-ui/core/theme`),
// which the engine reads to type `useTheme`, `withTheme`, `StyleSheet`, `styled`, `Global` and
// `ThemeProvider`; `Theme` is what the engine falls back to when the app registers none (the
// built-in theme). The names are not `Register` or `Theme`, which the block declares and would shadow.
// The built-in theme is the fallback only while the app registers no themes: once it does, the
// registered shape is the one base of the engine's `Theme`.
type GildFallback = GildCore.Register extends { themes: unknown } ? Record<never, never> : GildTheme

declare module '@umber-style/react' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Register extends GildCore.Register {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- merges into the engine's open interface
  interface Theme extends GildFallback {}
}
