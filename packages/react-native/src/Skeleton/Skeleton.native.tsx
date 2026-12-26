import { animation as motionAnimation, transition } from '@umber-style/motion'
import type { ReactNode } from 'react'
import { isLeftMirrored } from '../platform/leftSide'
import { mergeOverrides } from '../platform/overrides'
import { keyframes, styled } from '@gild-ui/react-core/style/styled'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { SkeletonAnimation } from '@gild-ui/shared/props/Skeleton'
import {
  skeletonMirroredSweepSteps,
  skeletonPulse,
  skeletonReducedMotion,
  skeletonShapeStyles,
  skeletonShouldForwardProp,
  skeletonSweepSteps,
  skeletonSystemProps,
} from '@gild-ui/shared/styles/Skeleton'
import type { SkeletonProps } from '@gild-ui/react-core/Skeleton/Skeleton.types'

// The phone's Skeleton, over the same props as the web's: a `View` filled with the theme's
// `skeleton.base`, with the shapes of the web. The pulse is the web's, run by the motion driver; the
// wave, a gradient fixed to the page on the web, is a band of the theme's highlight that sweeps across
// the skeleton, fading in and out at its edges as the web's gradient does. With reduced motion asked
// for, nothing moves. A content is drawn invisible, and sizes the skeleton.

type Size = number | string

interface SkeletonStyleProps {
  animation?: SkeletonAnimation
  width?: Size
  height?: Size
  hasChildren?: boolean
  theme: StyleTheme
}

// Naming a motion key in an object style makes the binding draw an animated view from the first
// render, so the pulse, a style of the props, does not mount the skeleton again.
const skeletonMotion = transition({ property: 'none', duration: 0 })

// The theme's fill of a placeholder, which shows on any surface; it clips the band of the wave.
const baseStyle = ({ theme }: SkeletonStyleProps) => ({
  overflow: 'hidden' as const,
  backgroundColor: theme.skeleton.base,
})

const pulseStyle = ({ animation }: SkeletonStyleProps) =>
  animation === 'pulse' ? skeletonPulse : {}

// The size given; with a content and no width, the width of the content. A key that is not given is
// left out: on a phone an undefined value would replace an earlier one.
const dimensionStyle = ({ width, height, hasChildren }: SkeletonStyleProps) => ({
  ...(width !== undefined && { width }),
  ...(height !== undefined && { height }),
  ...(width === undefined && hasChildren && { alignSelf: 'flex-start' as const }),
})

const SkeletonRoot = styled('div', {
  name: 'Skeleton',
  label: 'skeleton',
  shouldForwardProp: (prop) => prop !== 'hasChildren' && skeletonShouldForwardProp(prop),
  systemProps: skeletonSystemProps,
})<SkeletonProps & { hasChildren: boolean }>(
  skeletonMotion,
  baseStyle,
  ...skeletonShapeStyles,
  pulseStyle,
  dimensionStyle,
  skeletonReducedMotion
)

// The content, kept invisible: a text is drawn by a `Text`, anything else by a `View`.
const HiddenContent = styled('div', {
  name: 'Skeleton',
  slot: 'content',
  label: 'SkeletonContent',
})({ opacity: 0 })

// An empty text skeleton is one line high: an invisible space sets its height, as on the web.
const SkeletonLine = styled('span', { label: 'SkeletonLine' })({ opacity: 0 })

// The band moves by a transform alone, which lays nothing out again on a frame.
const sweep = keyframes(skeletonSweepSteps)
const mirroredSweep = keyframes(skeletonMirroredSweepSteps)

const sweepOf = (steps: typeof sweep) =>
  motionAnimation({
    keyframes: steps,
    duration: 1600,
    easing: 'linear',
    iterations: 'infinite',
    reduce: 'none',
  })

// The band of the wave: half the skeleton wide, set at its left, from before its start to past its end;
// where `left` is laid out from the right, from the right, as the `left` it once animated was. Its
// animation is named in the object style, so the band is an animated view from the first render.
const SkeletonWave = styled('div', { label: 'SkeletonWave' })(
  {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '50%',
    flexDirection: 'row',
    ...sweepOf(sweep),
  },
  () => (isLeftMirrored() ? sweepOf(mirroredSweep) : {}),
  skeletonReducedMotion
)

// The web's band is a gradient, clear at its edges and the highlight at its middle; a phone draws no
// gradient, so the band is slices of the highlight, each as opaque as the gradient is on average over it.
const SLICES = 12
const waveSlices = Array.from({ length: SLICES }, (_, index) => ({
  key: `slice-${index}`,
  strength: 1 - Math.abs((2 * index + 1) / SLICES - 1),
}))

// `strength` is not a prop the platform's view knows: the base element keeps it from the view.
const SkeletonWaveSlice = styled('div', { label: 'SkeletonWaveSlice' })<{ strength: number }>(
  ({ theme, strength }: { theme: StyleTheme; strength: number }) => ({
    flex: 1,
    backgroundColor: theme.skeleton.highlight,
    opacity: strength,
  })
)

/** A space that is a line of text, and shows nothing. */
const NO_BREAK_SPACE = String.fromCodePoint(0xa0)

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number'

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
  const isEmptyLine = !hasChildren && variant === 'text' && height === undefined
  return (
    <SkeletonRoot
      variant={variant}
      animation={animation}
      width={width}
      height={height}
      hasChildren={hasChildren}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {animation === 'wave' && (
        <SkeletonWave>
          {waveSlices.map(({ key, strength }) => (
            <SkeletonWaveSlice key={key} strength={strength} />
          ))}
        </SkeletonWave>
      )}
      {hasChildren && (
        <HiddenContent
          as={isText(children) ? 'span' : undefined}
          {...mergeOverrides(slotProps?.content)}
        >
          {children}
        </HiddenContent>
      )}
      {isEmptyLine && <SkeletonLine>{NO_BREAK_SPACE}</SkeletonLine>}
    </SkeletonRoot>
  )
}
