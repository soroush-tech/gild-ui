import { createShouldForwardProp, props, type ShouldForwardProp } from './shouldForwardProp'
import { background, position, system, layout, space } from '@soroush.tech/styled-system'

const baseShouldForwardProp = createShouldForwardProp([
  ...props,
  'fallback',
  'objectFit',
  'objectPosition',
  'borderRadius',
])

// fetchPriority is a valid <img> attribute, but the style props' list of props pins an
// older list of attributes that lacks it.
export const imageShouldForwardProp: ShouldForwardProp = (prop, isAttribute) =>
  prop === 'fetchPriority' || baseShouldForwardProp(prop, isAttribute)

const objectSystem = system({
  objectFit: { property: 'objectFit' },
  objectPosition: { property: 'objectPosition' },
  borderRadius: { property: 'borderRadius', scale: 'radii' },
})

/** The style props of Image, in the order they are written. */
export const imageSystemProps = [layout, space, background, position, objectSystem]

/** Where an image is in trying its sources: its own, its `src` without `srcSet`, the fallback, or none left. */
export type ImagePhase = 'initial' | 'without-srcset' | 'fallback' | 'failed'

/**
 * The phase after a source failed to load in `phase`: the `src` alone after a `srcSet` failed, then the
 * fallback, then none. `failed` is the end, where `onError` is called.
 */
export const nextImagePhase = (
  phase: ImagePhase,
  { src, srcSet, fallback }: { src?: string; srcSet?: string; fallback?: string }
): ImagePhase => {
  if (phase === 'fallback' || phase === 'failed') return 'failed'
  // A srcset candidate failed: the plain src is tried before the fallback.
  if (phase === 'initial' && srcSet && src) return 'without-srcset'
  return fallback ? 'fallback' : 'failed'
}

/** The source and the source set an image shows in `phase`. */
export const imageSources = (
  phase: ImagePhase,
  { src, srcSet, fallback }: { src?: string; srcSet?: string; fallback?: string }
) => ({
  src: phase === 'fallback' || !src ? fallback : src,
  srcSet: phase === 'initial' ? srcSet : undefined,
})
