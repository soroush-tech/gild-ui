// The small part of semver the tools need: reading a version as a person or an agent writes it
// (`0.3`, `v0.3.1`, `0.3.x`, `^0.4.0`), ordering two, and matching the `x` range a step of `migrate`
// starts from. The same rules as the command line's, which the server cannot import.

const LOOSE = /^[v^~=\s]*(\d+)(?:\.(\d+|x))?(?:\.(\d+|x))?(-[0-9a-z.-]+)?\s*$/i

/**
 * A version as three numbers, from one written loosely: a missing or `x` part is 0 (`0.3` and
 * `0.3.x` are `0.3.0`), a leading `v`, `^`, `~` or `=` is dropped, a prerelease is kept. Undefined
 * for anything else.
 */
export const normalizeVersion = (text: string): string | undefined => {
  const match = LOOSE.exec(text)
  if (!match) return undefined
  const part = (value: string | undefined) => (value === undefined || /x/i.test(value) ? 0 : value)
  return `${match[1]}.${part(match[2])}.${part(match[3])}${match[4] ?? ''}`
}

/** The release a version is of: `0.4.0-alpha.1` is of `0.4.0`. */
export const releaseOf = (version: string): string => {
  const dash = version.indexOf('-')
  return dash === -1 ? version : version.slice(0, dash)
}

const comparePre = (a: string, b: string): number => {
  const isNumberA = /^\d+$/.test(a)
  const isNumberB = /^\d+$/.test(b)
  if (isNumberA && isNumberB) return Math.sign(Number(a) - Number(b))
  // A number sorts before text.
  if (isNumberA !== isNumberB) return isNumberA ? -1 : 1
  return Math.sign(a.localeCompare(b))
}

/**
 * Negative when `a` is before `b`, positive when after, 0 when equal; a prerelease is before its
 * release. Both are versions `normalizeVersion` wrote.
 */
export const compareVersions = (a: string, b: string): number => {
  const [coreA, preA = ''] = a.split(/-(.*)/)
  const [coreB, preB = ''] = b.split(/-(.*)/)
  const numbersA = coreA.split('.').map(Number)
  const numbersB = coreB.split('.').map(Number)
  for (let index = 0; index < 3; index += 1) {
    const difference = numbersA[index] - numbersB[index]
    if (difference !== 0) return Math.sign(difference)
  }
  if (!preA || !preB) return Math.sign(Number(!preA) - Number(!preB))
  const partsA = preA.split('.')
  const partsB = preB.split('.')
  for (let index = 0; index < Math.min(partsA.length, partsB.length); index += 1) {
    const result = comparePre(partsA[index], partsB[index])
    if (result !== 0) return result
  }
  return Math.sign(partsA.length - partsB.length)
}

/** Whether `version` is in `range`, a version with `x` where it may vary (`2.x`, `0.3.x`). */
export const matchesRange = (version: string, range: string): boolean => {
  const numbers = releaseOf(version).split('.')
  return range.split('.').every((part, index) => part === 'x' || part === numbers[index])
}
