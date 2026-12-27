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
export const collapsePartShouldForwardProp = createShouldForwardProp([
  'orientation',
  'collapsedSize',
])

/** The size a `Collapse` moves: its height, or - horizontal - its width. */
export const collapseSizeOf = (orientation: CollapseOrientation) =>
  orientation === 'horizontal' ? ('width' as const) : ('height' as const)

/** Whether a collapsed size is nothing: closed, the content is then out of reach (`inert`). */
export const isCollapsedToNothing = (collapsedSize: string | number) =>
  Number.parseFloat(String(collapsedSize)) === 0

/**
 * The root: a grid of one track, the wrapper's, which goes from `0fr` closed to `1fr` open - the height
 * of the content, or, horizontal, its width - and the browser moves the track, so what follows the
 * root moves with it and the size is never written. It cuts off what overflows. Horizontal, it is as
 * wide as its track, not as its container. The collapsed size is the wrapper's least size, which a
 * `0fr` track keeps.
 */
export const collapseRootStyles = ({
  status,
  duration,
  easing,
  orientation,
}: {
  status: TransitionStatus
  duration: number
  easing: string
  orientation: CollapseOrientation
  collapsedSize: string
}) => {
  const track = status === 'entering' || status === 'entered' ? '1fr' : '0fr'
  return orientation === 'horizontal'
    ? {
        display: 'grid',
        overflow: 'hidden' as const,
        width: 'max-content',
        gridTemplateColumns: track,
        ...transition({ property: 'grid-template-columns', duration, easing }),
      }
    : {
        display: 'grid',
        overflow: 'hidden' as const,
        gridTemplateRows: track,
        ...transition({ property: 'grid-template-rows', duration, easing }),
      }
}

/**
 * The wrapper, the root's one grid item, which holds the content: no smaller than the collapsed size,
 * and no bigger than the track, which it lets its content overflow, for the root to cut off. Its inner
 * box keeps the size of its content, so a padding or a border on it does not follow the edge.
 */
export const collapseWrapperStyles = ({
  orientation,
  collapsedSize,
}: {
  orientation: CollapseOrientation
  collapsedSize: string
}) =>
  orientation === 'horizontal'
    ? { display: 'flex', height: '100%', minWidth: collapsedSize }
    : { display: 'flex', alignItems: 'flex-start', width: '100%', minHeight: collapsedSize }

/**
 * The inner box, as wide as the wrapper and as tall as its content - or, horizontal, as tall as the
 * wrapper and as wide as its content, whatever the width of the root while it moves.
 */
export const collapseInnerStyles = ({ orientation }: { orientation: CollapseOrientation }) =>
  orientation === 'horizontal'
    ? { height: '100%', width: 'max-content', flexShrink: 0 }
    : { width: '100%' }
