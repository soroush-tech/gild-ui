// The engine escape hatches of a Vue app: `configure`, called once in the setup module of the app, the
// cache every rule is written to (`styleCache`, whose `extract()` is the CSS of a server render, and
// `createCache` for one of your own), `extractPageStyles` for the CSS of one page, `setNonceSource` for a
// strict style policy, `globalStyles`, and the marks that say how a part of a theme of your own is
// written (see `$modes` in theming.md).
export { createCache } from '@umber-style/cache'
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
export { default as styleCache } from './styleCache'
