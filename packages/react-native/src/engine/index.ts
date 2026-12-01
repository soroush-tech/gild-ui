// The engine's escape hatches that mean something on a phone: `configure`, called once in the setup
// module of the app, and the marks that say how a part of a theme of your own is written (see `$modes`
// in theming.md). `CacheProvider`, `createCache`, `styleCache`, `setNonceSource` and `globalStyles` are
// the web's: a phone has no style sheet.
export { asIs, defineTheme, fallback, val, variable } from '@umber-style/react-native'
export { configure } from './configure'
export type { ConfigureOptions } from '../../../react/src/engine/configure'
