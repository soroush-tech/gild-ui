import { platform } from './platform'

/**
 * The animation an element runs, as `name duration timing count`: the CSS longhands on the web, the
 * style given the motion driver on a phone; `undefined` for none.
 */
export const animationOf = (testId: string): unknown => {
  const painted = platform.painted(testId)
  return platform.select({
    web:
      painted.animationName === undefined || painted.animationName === 'none'
        ? undefined
        : [
            painted.animationName,
            painted.animationDuration,
            painted.animationTimingFunction,
            painted.animationIterationCount,
          ].join(' '),
    native: painted.animation,
  })
}
