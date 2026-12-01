// Raw engine escape hatches - most apps only need `Global` + `globalStyles` to render their own
// global styles, and `configure`, called once in the app's setup module. `CacheProvider` + `styleCache` are
// for server rendering: the cache the engine and the components write to (the configured one, the
// library's own by default), and the one the extraction of `@gild-ui/react/server` reads.
// `createCache` makes a cache of your own to give `configure`. `setNonceSource` gives a strict style
// policy its per-request nonce. `defineTheme` and the marks `asIs`, `val`, `fallback` and `variable`
// say how a part of a theme of your own is written (see `$modes` in theming.md).
export { createCache } from '@umber-style/cache'
export { asIs, defineTheme, fallback, setNonceSource, val, variable } from '../styleEngine'
export { CacheProvider } from '../theme/CacheProvider'
export { configure, type ConfigureOptions } from './configure'
export { default as styleCache } from './styleCache'
export { globalStyles } from './globalStyles'
