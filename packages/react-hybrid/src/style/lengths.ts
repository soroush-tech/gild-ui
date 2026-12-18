import type { SharedPercent, SharedRem } from '../engine/styleEngine'

/** A length both platforms draw: a number (pixels on the web, points on a phone), `'50%'` or `'14rem'`. */
export type SharedLengthValue = number | SharedPercent | SharedRem

/** The units a length both platforms take may be written in; `px` is read as its number. */
const SHARED_UNITS = ['px', 'rem', '%'] as const

/**
 * A length a prop was given, as both platforms draw it: a number as it is, `'40px'` as `40`, `'50%'` and
 * `'14rem'` as they are. Any other text (`calc(...)`, `'10vw'`, `'2em'`) is a CSS length the web alone
 * reads: `undefined`.
 */
export const toSharedLength = (value: number | string): SharedLengthValue | undefined => {
  if (typeof value === 'number') return value
  const unit = SHARED_UNITS.find((name) => value.endsWith(name))
  if (unit === undefined) return undefined
  const text = value.slice(0, -unit.length)
  const amount = Number(text)
  if (text === '' || text.trim() !== text || !Number.isFinite(amount)) return undefined
  return unit === 'px' ? amount : (value as SharedPercent | SharedRem)
}

/**
 * Lengths a component was given, split by who draws them: `shared`, for the top level of a style, the
 * ones both platforms draw; `web`, for its `web` part, the rest. A key not given is in neither.
 */
export const splitLengths = <K extends string>(lengths: Partial<Record<K, number | string>>) => {
  const shared: Partial<Record<K, SharedLengthValue>> = {}
  const web: Partial<Record<K, string>> = {}
  for (const key of Object.keys(lengths) as K[]) {
    const value = lengths[key]
    if (value === undefined) continue
    const length = toSharedLength(value)
    if (length === undefined) web[key] = value as string
    else shared[key] = length
  }
  return { shared, web }
}
