const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * Merges `overrides` onto `base`, recursing only where both sides are plain objects; arrays and
 * functions replace wholesale and `undefined` values are ignored. Neither argument is mutated.
 */
export const deepMerge = (base: object, overrides: object): Record<string, unknown> => {
  const merged: Record<string, unknown> = { ...base }
  const given: Record<string, unknown> = { ...overrides }
  for (const [key, value] of Object.entries(given)) {
    if (value === undefined) {
      continue
    }
    const baseValue = merged[key]
    merged[key] =
      isPlainObject(baseValue) && isPlainObject(value) ? deepMerge(baseValue, value) : value
  }
  return merged
}
