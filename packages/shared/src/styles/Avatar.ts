import { createShouldForwardProp, props } from './shouldForwardProp'
import { system, variant as styledVariant } from '@soroush.tech/styled-system'
import type { AvatarOwnProps } from '../props/Avatar'

export const avatarShouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'size',
  'ring',
  'ringColor',
  'ringWidth',
])

// size → theme.avatar scale → width + height
const avatarSizeSystem = system({
  size: { properties: ['width', 'height'], scale: 'avatar' },
})

// circular → 50%  /  rounded → theme.radii.md  /  square → 0
const avatarVariants = styledVariant({
  prop: 'variant',
  variants: {
    circular: { borderRadius: '50%' },
    rounded: { borderRadius: 'md' },
    square: { borderRadius: 0 },
  },
})

const avatarRing = ({ ring }: { ring?: boolean }) =>
  ring ? { outlineStyle: 'solid', outlineOffset: '2px' } : {}

// ringColor → theme.border  /  ringWidth → theme.borderWidths
const ringSystem = system({
  ringColor: { property: 'outlineColor', scale: 'border' },
  ringWidth: { property: 'outlineWidth', scale: 'borderWidths' },
})

/** A row that clips its content to its shape and centres it. */
export const avatarBaseStyles = {
  overflow: 'hidden',
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
  flexDirection: 'row',
} as const

/** The styles of the root, in the order they are written: its box, its size, its shape and its ring. */
export const avatarStyles = [
  avatarBaseStyles,
  avatarSizeSystem,
  avatarVariants,
  avatarRing,
  ringSystem,
] as const

/** The image fills the container. */
export const avatarImgStyles = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
} as const

/**
 * Which image an Avatar draws: its `src` and `srcSet` (`'primary'`), its `fallback` after they failed
 * (`'fallback'`), or none, and its content, once every source failed (`'failed'`).
 */
export type AvatarStep = 'primary' | 'fallback' | 'failed'

type AvatarSources = Pick<AvatarOwnProps, 'src' | 'srcSet' | 'fallback'>

/**
 * The sources of the image an Avatar draws at `step`, or `undefined` when it draws its content
 * instead: when it has no source, or every source failed. A `fallback` given alone is the `src`, so a
 * single error shows the content.
 */
export function avatarImage(
  { src, srcSet, fallback }: AvatarSources,
  step: AvatarStep
): { src?: string; srcSet?: string } | undefined {
  if (step === 'failed' || !(src || srcSet || fallback)) {
    return undefined
  }
  if (step === 'fallback') {
    return { src: fallback }
  }
  return { src: src ?? (srcSet ? undefined : fallback), srcSet }
}

/**
 * The step after the image of `step` failed to load: the `fallback` when a primary source existed and
 * the fallback has not been tried, else none. A fallback that was the only source was already the `src`.
 */
export function avatarStepAfterError(
  { src, srcSet, fallback }: AvatarSources,
  step: AvatarStep
): AvatarStep {
  return step === 'primary' && fallback && (src || srcSet) ? 'fallback' : 'failed'
}
