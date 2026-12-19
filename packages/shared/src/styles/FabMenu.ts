import type { AnyLiveValue } from '@umber-style/core'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { space } from '@soroush.tech/styled-system'
import { isRtl } from '../dom/isRtl'
import type { FabMenuAlign, FabMenuDirection } from '../props/FabMenu'
import type { StyleTheme, Theme } from '../theme/themes'

/** The root keeps the style props to itself. */
export const fabMenuRootShouldForwardProp = createShouldForwardProp([...props])

/** The style props of the root: its margin and padding, `theme.space` keys. */
export const fabMenuSystemProps = [space]

/**
 * The root: the trigger's own box. The actions are placed against it, out of the flow, so the page
 * holds only the trigger.
 */
export const fabMenuRootStyles = { position: 'relative', display: 'inline-flex' } as const

/** The list keeps where it goes, and the room it has, to itself. */
export const fabMenuListShouldForwardProp = createShouldForwardProp([
  'direction',
  'align',
  'maxWidth',
  'maxHeight',
])

/** What the list's styles read. */
export interface FabMenuListStyleProps {
  theme: StyleTheme
  direction: FabMenuDirection
  align: FabMenuAlign
  /**
   * Set once measured: the room a column has. A live value on the web (a CSS variable that holds the
   * pixels), so the list is one class however the room changes as the page scrolls or the window
   * resizes; a number of pixels elsewhere.
   */
  maxWidth?: number | AnyLiveValue
  maxHeight?: number | AnyLiveValue
}

/** The list of actions: a column above or below the trigger, or a row beside it, level with it. */
export const fabMenuListStyles = ({
  theme,
  direction,
  align,
  maxWidth,
  maxHeight,
}: FabMenuListStyleProps) => {
  // The room between the actions and the trigger is the same step as between the actions.
  const clear = `calc(100% + ${theme.space[1]})`
  // As wide as its widest action - or all of them in a row - not as the trigger it is placed beside.
  const base = {
    position: 'absolute',
    display: 'flex',
    gap: theme.space[1],
    width: 'max-content',
  } as const
  if (fabMenuIsRow(direction)) {
    // A row beside the trigger, level with it: the first action is the farthest on the start side,
    // the nearest on the end side, in either writing direction.
    return {
      ...base,
      flexDirection: 'row',
      top: 0,
      bottom: 0,
      alignItems: 'center',
      [direction === 'left' ? 'insetInlineEnd' : 'insetInlineStart']: clear,
    } as const
  }
  return {
    ...base,
    flexDirection: 'column',
    // No wider than the room it has, so a long label is cut; no taller, so a long column scrolls -
    // with a little room round it for the focus ring the scrolling would clip.
    ...(maxWidth !== undefined && { maxWidth }),
    ...(maxHeight !== undefined && {
      maxHeight,
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      scrollbarWidth: 'thin',
      padding: theme.space[0.5],
    }),
    [direction === 'up' ? 'bottom' : 'top']: clear,
    [align === 'end' ? 'insetInlineEnd' : 'insetInlineStart']: 0,
    alignItems: align === 'end' ? 'flex-end' : 'flex-start',
  } as const
}

/** The attribute that marks an action of a menu. */
export const fabMenuItemAttribute = 'data-fab-menu-item'

/** The actions a key can reach: the marked ones that are not disabled. */
export const fabMenuItemSelector = `[${fabMenuItemAttribute}]:not(:disabled)`

/** The color of an action that is given none: the trigger's is `primary`, its actions' the other. */
export const fabMenuItemDefaultColor = 'secondary'

/** Whether the actions are a row beside the trigger, not a column. */
export const fabMenuIsRow = (direction: FabMenuDirection) =>
  direction === 'left' || direction === 'right'

/** Whether the actions are drawn before the trigger: above it, or on its start side. */
export const fabMenuIsBefore = (direction: FabMenuDirection) =>
  direction === 'up' || direction === 'left'

/**
 * How long the action at `index` of `count` takes to zoom in, and out: the action next to the
 * trigger comes quickest, the farthest last - a stack that unfolds.
 */
export const fabMenuItemTimeout = (index: number, count: number, direction: FabMenuDirection) => {
  const order = fabMenuIsBefore(direction) ? count - 1 - index : index
  return { enter: 225 + 40 * order, exit: 150 }
}

/**
 * What a key pressed in the menu asks for: `'close'` (Escape, open), `'open'` (an arrow of the axis
 * the actions are drawn on, closed), `'walk'` (an arrow of that axis, Home or End, open), or nothing.
 */
export function fabMenuKeyAction(
  key: string,
  { isOpen, direction }: { isOpen: boolean; direction: FabMenuDirection }
): 'close' | 'open' | 'walk' | undefined {
  if (key === 'Escape') return isOpen ? 'close' : undefined
  // The arrows of the axis the actions are drawn on; the others are not the menu's.
  const [back, forward] = fabMenuIsRow(direction)
    ? ['ArrowLeft', 'ArrowRight']
    : ['ArrowUp', 'ArrowDown']
  if (isOpen) return [back, forward, 'Home', 'End'].includes(key) ? 'walk' : undefined
  // Closed, an arrow on the trigger opens it.
  return key === back || key === forward ? 'open' : undefined
}

/** The actions and the trigger in the order they are drawn: the actions before or after it. */
export const fabMenuDrawn = <Part>(
  actions: readonly Part[],
  trigger: Part,
  direction: FabMenuDirection
): Part[] => (fabMenuIsBefore(direction) ? [...actions, trigger] : [trigger, ...actions])

/**
 * The place, in the drawn order, a walking key moves the focus to from `at`: Home the first, End
 * the last, an arrow one step along the axis. A row reads the other way right to left, and so do
 * its arrows.
 */
export function fabMenuFocusTarget(
  key: string,
  {
    direction,
    isRtl: rtl,
    at,
    last,
  }: { direction: FabMenuDirection; isRtl: boolean; at: number; last: number }
): number {
  if (key === 'Home') return 0
  if (key === 'End') return last
  // A row goes toward the end of the line, which is the left in a right-to-left page.
  const rowToward = rtl ? 'ArrowLeft' : 'ArrowRight'
  const toward = fabMenuIsRow(direction) ? rowToward : 'ArrowDown'
  const step = key === toward ? 1 : -1
  return Math.min(last, Math.max(0, at + step))
}

/** Where the actions go once they have been measured against the window. */
export interface FabMenuLayout {
  /** The direction they go - the one asked for, unless a row would not fit. */
  direction: FabMenuDirection
  /**
   * The edge of the trigger a column lines up with - the one asked for, or, when none is, the one
   * that has the column go toward the side of the window with more room.
   */
  align: FabMenuAlign
  /** The widest a column may be, in pixels, so a long label is cut and not the screen. */
  maxWidth?: number
  /** The tallest a column may be, in pixels, so a long column scrolls and is not cut. */
  maxHeight?: number
}

/** The layout as it is asked for, before anything is measured: the end edge when no align is. */
export const fabMenuAskedLayout = (
  direction: FabMenuDirection,
  align?: FabMenuAlign
): FabMenuLayout => ({ direction, align: align ?? 'end' })

/** Whether two layouts are the same, so one measured again changes nothing. */
export const isSameFabMenuLayout = (first: FabMenuLayout, second: FabMenuLayout) =>
  first.direction === second.direction &&
  first.align === second.align &&
  first.maxWidth === second.maxWidth &&
  first.maxHeight === second.maxHeight

/**
 * The room kept from the window's edge (`theme.space[2]`) and the step between the actions
 * (`theme.space[1]`), in pixels.
 */
export const fabMenuSpacing = (themeSpace: Theme['space']) => ({
  margin: Number.parseFloat(String(themeSpace[2])),
  gap: Number.parseFloat(String(themeSpace[1])),
})

/** What the layout is worked out from: the trigger in the window, and the actions, measured. */
export interface FabMenuMeasures {
  direction: FabMenuDirection
  align?: FabMenuAlign
  /** The trigger's box, from the window's top left. */
  trigger: { top: number; bottom: number; left: number; right: number }
  /** The window's size. */
  window: { width: number; height: number }
  /** Whether the page reads right to left. */
  isRtl: boolean
  /** A row's own width: each action as wide as its label, and a step after each. Read for a row. */
  rowWidth: () => number
  /** The height the column of actions wants. Read for a column. */
  columnHeight: () => number
  /** The room kept from the window's edge, and the step between the actions. */
  margin: number
  gap: number
}

/**
 * Where the actions go, by the room each side of the trigger has: a row that is wider than the room
 * beside the trigger becomes a column - above it where there is more room above, else below - and a
 * column is no wider or taller than the room it has, so a long label is cut and a long column
 * scrolls. A column with no `align` asked for goes toward the side of the window with more room,
 * from the trigger's end edge when the rooms are equal.
 */
export function fabMenuLayout({
  direction,
  align,
  trigger,
  window: view,
  isRtl: rtl,
  rowWidth,
  columnHeight,
  margin,
  gap,
}: FabMenuMeasures): FabMenuLayout {
  const room = {
    top: trigger.top - margin,
    bottom: view.height - trigger.bottom - margin,
    left: trigger.left - margin,
    right: view.width - trigger.right - margin,
  }
  let column = direction
  if (fabMenuIsRow(direction)) {
    // The window's left or right, from the page's start or end side of the trigger.
    const side = (direction === 'left') !== rtl ? room.left : room.right
    if (rowWidth() <= side) return fabMenuAskedLayout(direction, align)
    column = room.top >= room.bottom ? 'up' : 'down'
  }
  // A column goes up or down from the trigger, along its start or end edge. From its end edge it
  // goes toward the page's start: the window's left, or its right right to left.
  const height = (column === 'up' ? room.top : room.bottom) - gap
  const startward = rtl ? room.right : room.left
  const endward = rtl ? room.left : room.right
  const edge = align ?? (endward > startward ? 'start' : 'end')
  const width =
    (edge === 'end') !== rtl ? trigger.right - margin : view.width - trigger.left - margin
  return {
    direction: column,
    align: edge,
    maxWidth: Math.max(0, width),
    // The whole height the actions want, kept while they scroll.
    maxHeight: columnHeight() > height ? Math.max(0, height) : undefined,
  }
}

/**
 * Measures the actions of the list against the window, in a browser: the trigger's box, the page's
 * direction, a row's own width - each action as wide as its label, whether or not it is cut now -
 * and the height a column wants. See `fabMenuLayout`.
 */
export const measureFabMenuLayout = (
  list: HTMLElement,
  trigger: HTMLElement,
  options: Pick<FabMenuMeasures, 'direction' | 'align' | 'margin' | 'gap'>
): FabMenuLayout =>
  fabMenuLayout({
    ...options,
    trigger: trigger.getBoundingClientRect(),
    window: { width: window.innerWidth, height: window.innerHeight },
    isRtl: isRtl(trigger),
    rowWidth: () => {
      const items = [...list.querySelectorAll<HTMLElement>(`[${fabMenuItemAttribute}]`)]
      const natural = items.reduce((sum, item) => {
        // The label is cut when the action is: its full width is the text's, less what is shown.
        const text = item.querySelector<HTMLElement>('[data-fab-label]')!
        return sum + item.offsetWidth + (text.scrollWidth - text.clientWidth)
      }, 0)
      return natural + options.gap * items.length
    },
    columnHeight: () => list.scrollHeight,
  })
