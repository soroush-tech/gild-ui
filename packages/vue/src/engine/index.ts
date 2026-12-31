// The engine escape hatches of a Vue app: `configure`, called once in the setup module of the app, the
// cache every rule is written to (`getStyleCache()`, whose `extract()` is the CSS of a server render, and
// `createCache` for one of your own), `extractPageStyles` for the CSS of one page, `setNonceSource` for a
// strict style policy, `globalStyles`, and the marks that say how a part of a theme of your own is
// written (see `$modes` in theming.md). `rtl` is the plugin that mirrors the app
// (`configure({ plugins: [rtl()] })`), `dir` gives a property a value for each direction, and `keep` a value that is never flipped.
import '../bridge'
export { createCache } from './createCache'
export { dir, keep, rtl } from '@umber-style/rtl'
export type { DirValues, RtlOptions } from '@umber-style/rtl'
export type { CachePlugin, ThemeRefs } from '@umber-style/vue'
export { extractPageStyles } from '@umber-style/core'
export {
  asIs,
  defineTheme,
  fallback,
  globalStyles,
  setNonceSource,
  val,
  variable,
} from '@umber-style/vue'
export { configure, type ConfigureOptions } from './configure'
export { getStyleCache, styleCache } from './styleCache'
