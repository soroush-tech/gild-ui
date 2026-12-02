import { dir } from '@umber-style/rtl'
import type { CachePlugin } from '@umber-style/react'

// Whether the app mirrors itself: `configure` was given the plugin `rtl()`. A component that writes
// its own right-to-left rules (`'[dir="rtl"] &'`) writes them only while the app does not, or the
// plugin would flip them a second time; and one whose declarations must keep their side
// (a chevron drawn with the borders it has) pins them with `keep`. With no plugin, a component
// writes exactly what it wrote before.
let mirrored = false

/** Records what `configure` was given: the app mirrors itself when `rtl` is one of its plugins. */
export const setMirrored = (plugins?: readonly CachePlugin[]) => {
  mirrored = plugins?.some(({ name }) => name === 'rtl') ?? false
}

/** Whether the app mirrors itself with the plugin `rtl()`. */
export const isMirrored = () => mirrored

/** `value`, which the plugin does not flip: it is the same in both directions. Plain `value` when the app does not mirror itself. */
export const keep = <T extends string | number>(value: T): T =>
  mirrored ? dir({ ltr: value, rtl: value }) : value
