import { platform } from './platform'

/**
 * The animation an element runs, as `name duration timing count`: the CSS longhands on the web, the
 * longhands given the motion driver on a phone (a duration in milliseconds, told in seconds as the web
 * computes it); `undefined` for none.
 */
export const animationOf = (testId: string): unknown => {
  const painted = platform.painted(testId)
  if (painted.animationName === undefined || painted.animationName === 'none') return undefined
  const duration = platform.select({
    web: painted.animationDuration,
    native: `${Number(painted.animationDuration) / 1000}s`,
  })
  return [
    painted.animationName,
    duration,
    painted.animationTimingFunction,
    painted.animationIterationCount,
  ].join(' ')
}
