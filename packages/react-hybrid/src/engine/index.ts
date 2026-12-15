// The engine's escape hatches, for both platforms: `configure`, called once in the setup module of the
// app, the marks that say how a part of a theme of your own is written (`asIs`, `val`, `fallback`,
// `variable`, `defineTheme`), `globalStyles`, the reset of the page for `Global`, and the right-to-left
// plugin (`rtl`, with `dir` for a value of each direction and `keep` for one that is never flipped).
export { dir, keep, rtl } from '@umber-style/rtl'
export type { DirValues, RtlOptions } from '@umber-style/rtl'
export { asIs, defineTheme, fallback, val, variable } from './styleEngine'
export type { CachePlugin } from './styleEngine'
export { configure } from './configure'
export type { ConfigureOptions } from './types'
export { globalStyles } from './globalStyles'
