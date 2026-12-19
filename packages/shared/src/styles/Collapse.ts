import { transition } from '@umber-style/motion'
import { createShouldForwardProp } from './shouldForwardProp'
import type { CollapseOrientation } from '../props/Collapse'
import type { TransitionStatus } from '../props/Transition'

/** The props of the root of a `Collapse` that are its own, kept from the element. */
export const collapseShouldForwardProp = createShouldForwardProp([
  'status',
  'duration',
  'easing',
  'orientation',
  'collapsedSize',
])

/** The props of the wrapper and the inner box of a `Collapse` that are its own, kept from the element. */
export const collapsePartShouldForwardProp = createShouldForwardProp(['orientation'])

/** The size a `Collapse` moves: its height, or - horizontal - its width. */
export const collapseSizeOf = (orientation: CollapseOrientation) =>
  orientation === 'horizontal' ? ('width' as const) : ('height' as const)

/**
 * The root: it hides what overflows and moves its size. Closed, it keeps its collapsed size, and is
 * hidden when that is nothing; the move between is set on the node as it goes. Open, a horizontal
 * root is as wide as its content, not as its container.
 */
export const collapseRootStyles = ({
  status,
  duration,
  easing,
  orientation,
  collapsedSize,
}: {
  status: TransitionStatus
  duration: number
  easing: string
  orientation: CollapseOrientation
  collapsedSize: string
}) => {
  const size = collapseSizeOf(orientation)
  return {
    overflow: 'hidden' as const,
    ...transition({ property: size, duration, easing }),
    ...(orientation === 'horizontal' && status !== 'exited' && { width: 'max-content' }),
    ...(status === 'exited' && {
      [size]: collapsedSize,
      ...(Number.parseFloat(collapsedSize) === 0 && { visibility: 'hidden' as const }),
    }),
  }
}

/**
 * The wrapper, which holds the content and is measured. Horizontal, it is as wide as its content,
 * whatever the root's width is while it moves.
 */
export const collapseWrapperStyles = ({ orientation }: { orientation: CollapseOrientation }) =>
  orientation === 'horizontal'
    ? { display: 'flex', height: '100%', width: 'max-content' }
    : { display: 'flex', width: '100%' }

/** The inner box, as tall - or, horizontal, as wide - as the wrapper. */
export const collapseInnerStyles = ({ orientation }: { orientation: CollapseOrientation }) =>
  orientation === 'horizontal' ? { height: '100%' } : { width: '100%' }
