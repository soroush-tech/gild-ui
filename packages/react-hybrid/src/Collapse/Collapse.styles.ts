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

/** What the root of a `Collapse` is drawn from: where it is, how it moves, and the two sizes a phone moves it between. */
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
 * horizontal, it is as wide as its track. On a phone the size is a number at both ends: the collapsed
 * size closed, the content's as it was laid out open, so content that grows while open is followed.
 * Closed at nothing, it takes no touch. Its object style names a transition, so a phone animates it from
 * the start.
 */
export const collapseRootStyles: readonly [
  SharedStyleObject,
  SharedStyleFunction<StyleTheme, CollapseRootStyleProps>,
] = [
  {
    overflow: 'hidden',
    // A transition key in an object style, so the engine wraps the root in the driver's animated view
    // from its first render on a phone: from a function style alone it would wrap it late, mount it again
    // and warn. No property and no time: the transition of the size below replaces it.
    ...transition({ duration: 0 }),
    web: { display: 'grid' },
  },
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
      native: {
        ...transition({ property: size, duration, easing }),
        ...drawnSize(size, isClosed, collapsedSize, contentSize),
      },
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
 * with the root. On the web it is the root's grid item: no smaller than the collapsed size and no bigger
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
