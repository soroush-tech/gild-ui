import { type HTMLAttributes } from 'react'
import type { SpaceProps, PaddingProps } from '@soroush.tech/styled-system'
import { alpha, styled, keyframes } from '../style/styled'
import { type StyleTheme, type Theme } from '../theme/themes'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { system, variant as styledVariant, space } from '@soroush.tech/styled-system'
import { mergeOverrides, type SlotProps, type StyleOverride } from '#overrides'
import type { SkeletonSlot } from './Skeleton.types'

export type SkeletonVariant = 'text' | 'circular' | 'rectangular'
export type SkeletonAnimation = 'pulse' | 'wave' | false
export type SkeletonRadius = keyof Theme['radii']

export interface SkeletonProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'style'>, Omit<SpaceProps, keyof PaddingProps> {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<SkeletonSlot>
  /** Shape of the placeholder. Default: `'text'`. */
  variant?: SkeletonVariant
  /** Corner radius - resolves against `theme.radii` (sq · sm · md · lg). Overrides the variant default. */
  borderRadius?: SkeletonRadius
  /** Loading animation. `false` disables it. Default: `'pulse'`. */
  animation?: SkeletonAnimation
  /** Width. Number → px; string → raw CSS unit (e.g. `'10rem'`). Inferred from children when omitted. */
  width?: number | string
  /** Height. Number → px; string → raw CSS unit. */
  height?: number | string
}

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'animation',
  'width',
  'height',
])

// Opacity fade - size-independent, so every skeleton on the page reads identically.
const pulse = keyframes({
  '0%': { opacity: 1 },
  '50%': { opacity: 0.4 },
  '100%': { opacity: 1 },
})

// Sweeps the shimmer band across the viewport, not the element - see animationStyle's wave branch.
const wave = keyframes({
  from: { backgroundPositionX: '100vw' },
  to: { backgroundPositionX: '-100vw' },
})

// Default corner radius for the non-circular shapes. An explicit borderRadius prop overrides these.
// text → theme.radii.sm  /  rectangular → theme.radii.sq (0)
const shapeVariants = styledVariant({
  prop: 'variant',
  variants: {
    text: { borderRadius: 'sm' },
    rectangular: { borderRadius: 'sq' },
  },
})

// borderRadius → theme.radii scale. Composed after shapeVariants so it overrides.
const radiusSystem = system({
  borderRadius: { property: 'borderRadius', scale: 'radii' },
})

// A circle stays a circle - 50% always wins, even over an explicit borderRadius. Composed last of the radius rules.
const circularStyle = ({ variant }: SkeletonProps) =>
  variant === 'circular' ? { borderRadius: '50%' } : {}

// A veil of the text colour, not a surface colour: it shows on any surface it sits on (a page, a
// card, a dialog), in a light theme and a dark one. A surface colour vanished on that same surface.
const baseStyle = ({ theme }: SkeletonProps & { theme: StyleTheme }) => ({
  display: 'block',
  backgroundColor: alpha(theme.text.primary, 0.11),
})

// Number → px (the engine's default); string → raw. Empty text skeletons get a line's height via the nbsp trick.
const dimensionStyle = ({ width, height, variant }: SkeletonProps) => ({
  width,
  height: height ?? (variant === 'text' ? 'auto' : undefined),
  ...(variant === 'text' && height === undefined
    ? { '&:empty::before': { content: String.raw`"\00a0"` } }
    : {}),
})

const animationStyle = ({ animation, theme }: SkeletonProps & { theme: StyleTheme }) => {
  if (animation === 'pulse') {
    return { animation: `${pulse} 2s ease-in-out infinite` }
  }
  if (animation === 'wave') {
    // The gradient is anchored to the viewport (background-attachment: fixed), so one
    // shimmer band sweeps across the whole page. Each skeleton reveals the slice under
    // it, keeping wide and narrow skeletons visually in sync regardless of their size.
    return {
      backgroundImage: `linear-gradient(90deg, transparent, ${theme.skeleton.highlight}, transparent)`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: '50vw 100%',
      backgroundAttachment: 'fixed',
      animation: `${wave} 1.6s linear infinite`,
    }
  }
  return {}
}

const reducedMotionStyle = {
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}

const SkeletonRoot = styled('span', {
  name: 'Skeleton',
  label: 'skeleton',
  shouldForwardProp,
  systemProps: [space],
})<SkeletonProps>(
  baseStyle,
  shapeVariants,
  radiusSystem,
  circularStyle,
  animationStyle,
  dimensionStyle,
  reducedMotionStyle
)

// Sizes the skeleton to its children while keeping them invisible.
const HiddenContent = styled('span', {
  name: 'Skeleton',
  slot: 'content',
  label: 'SkeletonContent',
})({ visibility: 'hidden', display: 'block' })

export function Skeleton({
  variant = 'text',
  animation = 'pulse',
  width,
  height,
  children,
  className,
  style,
  slotProps,
  ...rest
}: Readonly<SkeletonProps>) {
  const hasChildren = children != null && children !== ''
  const resolvedWidth = width ?? (hasChildren ? 'fit-content' : undefined)

  return (
    <SkeletonRoot
      variant={variant}
      animation={animation}
      width={resolvedWidth}
      height={height}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {hasChildren ? <HiddenContent {...slotProps?.content}>{children}</HiddenContent> : null}
    </SkeletonRoot>
  )
}
