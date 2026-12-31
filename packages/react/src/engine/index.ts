// Raw engine escape hatches - most apps only need `Global` + `globalStyles` to render their own
// global styles, and `configure`, called once in the app's setup module. `CacheProvider` + `getStyleCache()` are
// for server rendering: the cache the engine and the components write to (the configured one, the
// library's own by default), and the one the extraction of `@gild-ui/react/server` reads.
// `createCache` makes a cache of your own to give `configure`. `setNonceSource` gives a strict style
// policy its per-request nonce. `defineTheme` and the marks `asIs`, `val`, `fallback` and `variable`
// say how a part of a theme of your own is written (see `$modes` in theming.md). `rtl` is the plugin
// that mirrors the app (`configure({ plugins: [rtl()] })`), `dir` gives a property a value for each
// direction, `keep` a value that is never flipped, and `ThemeRefs<T>` types a theme `T` as a style
// function is given it (`StyleTheme` of the root is that of the app's theme; see right-to-left in engine.md).
export { createCache } from './createCache'
export { dir, keep, rtl } from '@umber-style/rtl'
export type { DirValues, RtlOptions } from '@umber-style/rtl'
export type { CachePlugin, ThemeRefs } from '@umber-style/react'
export {
  asIs,
  defineTheme,
  fallback,
  setNonceSource,
  val,
  variable,
} from '@gild-ui/react-core/styleEngine'
export { CacheProvider } from '../theme/CacheProvider'
export { configure, type ConfigureOptions } from './configure'
export { getStyleCache, styleCache } from './styleCache'
export { globalStyles } from './globalStyles'
