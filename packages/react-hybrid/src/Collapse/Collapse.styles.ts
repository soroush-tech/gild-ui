import type { CollapseOrientation } from '@gild-ui/shared/props/Collapse'
import type { TransitionStatus } from '@gild-ui/shared/props/Transition'
import { collapseSizeOf, isCollapsedToNothing } from '@gild-ui/shared/styles/Collapse'
import type { LiveNumber } from '../base'
import {
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'

/** What the root of a `Collapse` is drawn from: where it is, how the web moves it, and the two sizes a phone draws it at. */
export interface CollapseRootStyleProps {
  status: TransitionStatus
  duration: number
  easing: string
  orientation: CollapseOrientation
  collapsedSize: string | number
  /**
   * The size of the content as it was laid out, which a phone draws the root at open; none before the
   * first layout. A live value on the web, whose grid track follows the content without it; the number
   * on a phone.
   */
  contentSize: LiveNumber | undefined
}

type Size = 'height' | 'width'
type Percent = `${number}%`

const isPercent = (value: string): value is Percent => /^-?(?:\d+(?:\.\d+)?|\.\d+)%$/.test(value)

/** A length a phone draws, along `size`. */
const sized = (size: Size, value: number | Percent) =>
  size === 'height' ? { height: value } : { width: value }

/**
 * The collapsed size along `size` on a phone: a number or a percentage; a length with another unit
 * (`'2rem'`) as its number of points, as a phone has no units.
 */
const collapsedTo = (size: Size, collapsedSize: string | number) => {
  if (typeof collapsedSize === 'number' || isPercent(collapsedSize))
    return sized(size, collapsedSize)
  return sized(size, Number.parseFloat(collapsedSize) || 0)
}

/** The size a phone draws the root at: the collapsed size closed; open, the content's once it is laid out. */
const drawnSize = (
  size: Size,
  isClosed: boolean,
  collapsedSize: string | number,
  contentSize: LiveNumber | undefined
) => {
  if (isClosed) return collapsedTo(size, collapsedSize)
  // A phone's live number is the number itself (`useLiveNumber`), never a live value.
  return contentSize === undefined ? {} : sized(size, contentSize as number)
}

/** The collapsed size as the web writes it: a number in pixels, any other length as it is. */
const webLength = (collapsedSize: string | number) =>
  typeof collapsedSize === 'number' ? `${collapsedSize}px` : collapsedSize

/**
 * The root: it cuts off its content and moves its size. On the web it is a grid of one track, the
 * wrapper's, which goes from `0fr` closed to `1fr` open - the content's height, or, horizontal, its
 * width - and the browser moves the track, so what follows it moves with it and no size is written;
 * horizontal, it is as wide as its track. On a phone the size is a number at both ends, which changes at
 * once: the collapsed size closed, the content's as it was laid out open, so content that grows while
 * open is followed. The platform animates the change of its frame (the layout transition the component
 * gives it), so no size moves frame by frame. Closed at nothing, it takes no touch.
 *
 * It cuts off its content: with `hidden` on the web, with `scroll` on a phone. Both clip on iOS and
 * Android, but the layout engine (Yoga) lays a child of a view that does not scroll out at most as big
 * as the view along both axes: under a root 0 tall the wrapper would be 0 tall, report 0, and the root
 * would never open. Under a view that scrolls a child keeps its content's size, as a browser keeps it.
 */
export const collapseRootStyles: readonly [
  SharedStyleObject,
  SharedStyleFunction<StyleTheme, CollapseRootStyleProps>,
] = [
  { web: { display: 'grid', overflow: 'hidden' }, native: { overflow: 'scroll' } },
  ({ status, duration, easing, orientation, collapsedSize, contentSize }) => {
    const size = collapseSizeOf(orientation)
    const isClosed = status === 'exited' || status === 'exiting'
    const isHidden = status === 'exited' && isCollapsedToNothing(collapsedSize)
    const track = isClosed ? '0fr' : '1fr'
    return {
      flexDirection: orientation === 'horizontal' ? 'row' : 'column',
      ...(isHidden && { pointerEvents: 'none' }),
      web:
        orientation === 'horizontal'
          ? {
              width: 'max-content',
              gridTemplateColumns: track,
              ...transition({ property: 'grid-template-columns', duration, easing }),
            }
          : {
              gridTemplateRows: track,
              ...transition({ property: 'grid-template-rows', duration, easing }),
            },
      native: drawnSize(size, isClosed, collapsedSize, contentSize),
    }
  },
]

/** What the wrapper is drawn from: the way it opens, and the collapsed size, its least size on the web. */
export interface CollapseWrapperStyleProps {
  orientation: CollapseOrientation
  collapsedSize: string | number
}

/**
 * The wrapper, which holds the content and is laid out at its size on a phone, where it never shrinks
 * with the root, which scrolls. On the web it is the root's grid item: no smaller than the collapsed size and no bigger
 * than the track, its content overflowing it for the root to cut off, and laid out at the top, so its
 * inner box keeps the size of its content.
 */
export const collapseWrapperStyles: SharedStyleFunction<StyleTheme, CollapseWrapperStyleProps> = ({
  orientation,
  collapsedSize,
}) =>
  orientation === 'horizontal'
    ? {
        height: '100%',
        flexShrink: 0,
        web: { display: 'flex', minWidth: webLength(collapsedSize) },
      }
    : {
        width: '100%',
        flexShrink: 0,
        web: { display: 'flex', alignItems: 'flex-start', minHeight: webLength(collapsedSize) },
      }

/**
 * The inner box, as tall (or, horizontal, as wide) as the wrapper. Horizontal on the web, it is as wide
 * as its content, whatever the width of the wrapper while the root moves.
 */
export const collapseInnerStyles: SharedStyleFunction<
  StyleTheme,
  { orientation: CollapseOrientation }
> = ({ orientation }) =>
  orientation === 'horizontal'
    ? { height: '100%', web: { width: 'max-content', flexShrink: 0 } }
    : { width: '100%' }
