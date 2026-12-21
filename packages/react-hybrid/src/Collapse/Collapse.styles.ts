import type { CollapseOrientation } from '@gild-ui/shared/props/Collapse'
import type { TransitionStatus } from '@gild-ui/shared/props/Transition'
import { collapseSizeOf } from '@gild-ui/shared/styles/Collapse'
import type { LiveNumber } from '../base'
import {
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'

/** What the root of a `Collapse` is drawn from: where it is, how it moves, and the two sizes it moves between. */
export interface CollapseRootStyleProps {
  status: TransitionStatus
  duration: number
  easing: string
  orientation: CollapseOrientation
  collapsedSize: string | number
  /**
   * The size of the content as it was laid out; none before the first layout. A live value on the web,
   * so the root is one class however the content grows; the number on a phone.
   */
  contentSize: LiveNumber | undefined
}

type Size = 'height' | 'width'
type Percent = `${number}%`

const isPercent = (value: string): value is Percent => /^-?(?:\d+(?:\.\d+)?|\.\d+)%$/.test(value)

/** Whether a collapsed size is nothing: closed, the root is then hidden. */
export const isCollapsedToNothing = (collapsedSize: string | number) =>
  Number.parseFloat(String(collapsedSize)) === 0

/** A length both platforms draw, along `size`. */
const sized = (size: Size, value: number | Percent): SharedStyleObject =>
  size === 'height' ? { height: value } : { width: value }

/**
 * The collapsed size along `size`: a number or a percentage on both platforms; a length with another unit
 * (`'2rem'`) as it is on the web, and as its number of points on a phone, which has no units.
 */
const collapsedTo = (size: Size, collapsedSize: string | number): SharedStyleObject => {
  if (typeof collapsedSize === 'number' || isPercent(collapsedSize))
    return sized(size, collapsedSize)
  const points = Number.parseFloat(collapsedSize) || 0
  return {
    web: size === 'height' ? { height: collapsedSize } : { width: collapsedSize },
    native: size === 'height' ? { height: points } : { width: points },
  }
}

/**
 * The content's size along `size`: on the web from the CSS variable that holds its pixels; on a phone the
 * number itself (`useLiveNumber`), never a live value.
 */
const contentSized = (size: Size, contentSize: LiveNumber): SharedStyleObject => {
  const web = `calc(${contentSize} * 1px)`
  const native = contentSize as number
  return size === 'height'
    ? { web: { height: web }, native: { height: native } }
    : { web: { width: web }, native: { width: native } }
}

/** The size the root is drawn at: the collapsed size closed; open, the content's once it is laid out. */
const drawnSize = (
  size: Size,
  isClosed: boolean,
  collapsedSize: string | number,
  contentSize: LiveNumber | undefined
): SharedStyleObject => {
  if (isClosed) return collapsedTo(size, collapsedSize)
  return contentSize === undefined ? {} : contentSized(size, contentSize)
}

/**
 * The root: it cuts off its content and moves its size, a number at both ends: the collapsed size closed,
 * the content's as it was laid out open, so content that grows while open is followed. Closed at nothing,
 * it takes no touch, and on the web no focus either (`visibility: hidden`). Its object style names a
 * transition, so a phone animates it from the start.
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
    web: { display: 'flex' },
  },
  ({ status, duration, easing, orientation, collapsedSize, contentSize }) => {
    const size = collapseSizeOf(orientation)
    const isClosed = status === 'exited' || status === 'exiting'
    const isHidden = status === 'exited' && isCollapsedToNothing(collapsedSize)
    const { web, ...drawn } = drawnSize(size, isClosed, collapsedSize, contentSize)
    return {
      flexDirection: orientation === 'horizontal' ? 'row' : 'column',
      ...transition({ property: size, duration, easing }),
      ...drawn,
      ...(isHidden && { pointerEvents: 'none' }),
      web: { ...web, ...(isHidden && { visibility: 'hidden' }) },
    }
  },
]

/**
 * The wrapper, which holds the content and is laid out at its size: it never shrinks with the root, and
 * horizontal it is as wide as its content (on the web, whose text would wrap to the root's width).
 */
export const collapseWrapperStyles: SharedStyleFunction<
  StyleTheme,
  { orientation: CollapseOrientation }
> = ({ orientation }) =>
  orientation === 'horizontal'
    ? { height: '100%', flexShrink: 0, web: { display: 'flex', width: 'max-content' } }
    : { width: '100%', flexShrink: 0, web: { display: 'flex' } }

/** The inner box, as tall (or, horizontal, as wide) as the wrapper. */
export const collapseInnerStyles: SharedStyleFunction<
  StyleTheme,
  { orientation: CollapseOrientation }
> = ({ orientation }) => (orientation === 'horizontal' ? { height: '100%' } : { width: '100%' })
