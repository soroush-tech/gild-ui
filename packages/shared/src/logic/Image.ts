import { nextImagePhase, type ImagePhase } from '../styles/Image'
import type { ImageSourceSet } from './sources'

/**
 * What an image does when the source of `phase` fails to load: it moves to the next source, and
 * tells `onError` once none is left.
 */
export const imageErrorHandler =
  (
    phase: ImagePhase,
    given: ImageSourceSet,
    setPhase: (next: ImagePhase) => void,
    onError?: () => void
  ) =>
  () => {
    // Every source failed already: nothing is left to try.
    if (phase === 'failed') return
    const next = nextImagePhase(phase, given)
    setPhase(next)
    if (next === 'failed') onError?.()
  }
