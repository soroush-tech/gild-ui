// The engine's escape hatches that mean something on a phone: `configure`, called once in the setup
// module of the app, and the marks that say how a part of a theme of your own is written (see `$modes`
// in theming.md). `rtl` is the plugin that mirrors the app (`configure({ plugins: [rtl()] })`),
// `dir` gives a property a value for each direction, and `keep` a value that is never flipped. `CacheProvider`, `createCache`, `getStyleCache`, `styleCache`, `setNonceSource` and `globalStyles` are
// the web's: a phone has no style sheet.
export { asIs, defineTheme, fallback, val, variable } from '@umber-style/react-native'
export { dir, keep, rtl } from '@umber-style/rtl'
export type { DirValues, RtlOptions } from '@umber-style/rtl'
export type { NativeDirection, NativePlugin, NativePluginContext } from '@umber-style/react-native'
export { configure, type ConfigureOptions } from './configure'
