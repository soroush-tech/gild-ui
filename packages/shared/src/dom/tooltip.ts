import type { FixedTooltipPlacement, TooltipPlacement } from '../props/Tooltip'
import type { AnchoredPlacement, PlacementContext, PlacementOrigins } from './anchoredPlacement'

// What a tooltip does that has nothing to do with a framework: where it sits beside its child, where
// its arrow points, the group whose tooltips open with no delay, the delays that open and close it,
// and what its child is named or described by. Each platform renders it and hands it its events.

/** How close a tooltip keeps to the window's edge, how far from its child, and how big its arrow is. */
export const TOOLTIP_MARGIN = 8
export const TOOLTIP_GAP = 8
export const TOOLTIP_ARROW = 8

const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const

/**
 * The origins `computePopoverPosition` places a tooltip with: its edge against the child's edge on
 * its side, and - for `-start` and `-end` - the two lined up on the same end. `start` is logical:
 * the right edge in a right-to-left page, and `left` and `right` swap there too. The placement
 * flips to the other side on its own where the window has no room.
 */
export function getTooltipOrigins(
  placement: FixedTooltipPlacement,
  isRtl: boolean
): PlacementOrigins {
  const [side, end] = placement.split('-') as [keyof typeof opposite, 'start' | 'end' | undefined]
  const isVertical = side === 'top' || side === 'bottom'
  if (isVertical) {
    // Along the side: the child's start or end edge, or the middle.
    let edge: 'left' | 'right' | 'center' = 'center'
    if (end !== undefined) edge = (end === 'start') !== isRtl ? 'left' : 'right'
    return {
      anchorOrigin: { vertical: side, horizontal: edge },
      transformOrigin: { vertical: opposite[side], horizontal: edge },
    }
  }
  // The sides that are the page's left and right swap right to left; the vertical ones do not.
  const toward = (isRtl ? opposite[side] : side) as 'left' | 'right'
  // Along the side: the child's top or bottom edge, or the middle.
  let edge: 'top' | 'bottom' | 'center' = 'center'
  if (end !== undefined) edge = end === 'start' ? 'top' : 'bottom'
  return {
    anchorOrigin: { vertical: edge, horizontal: toward },
    transformOrigin: { vertical: edge, horizontal: opposite[toward] },
  }
}

const AUTO_SIDES = ['top', 'bottom', 'right', 'left'] as const

/**
 * The fixed placement a placement stands for. `auto` is the side of the child with the most room
 * left once the tooltip is on it - above, below, then beside, on a tie - and `auto-start` and
 * `auto-end` line it up with that end of the side. The window is measured, so a tooltip next to
 * the window edge goes to the other side.
 */
export function resolveTooltipPlacement(
  placement: TooltipPlacement,
  { anchorRect, surfaceSize, viewport, isRtl }: PlacementContext
): FixedTooltipPlacement {
  if (!placement.startsWith('auto')) return placement as FixedTooltipPlacement
  const room = {
    top: anchorRect.top - surfaceSize.height,
    bottom: viewport.height - anchorRect.bottom - surfaceSize.height,
    left: anchorRect.left - surfaceSize.width,
    right: viewport.width - anchorRect.right - surfaceSize.width,
  }
  const side = AUTO_SIDES.reduce((best, next) => (room[next] > room[best] ? next : best), 'top')
  // The sides here are the window's; the placements' left and right are the page's start and end.
  const isBeside = side === 'left' || side === 'right'
  const logical = isBeside && isRtl ? opposite[side] : side
  const end = placement.split('-')[1]
  return (end ? `${logical}-${end}` : logical) as FixedTooltipPlacement
}

/** The origins of a placement in its context: `auto` resolved, then the fixed placement's. */
export const getTooltipPlacementOrigins = (
  placement: TooltipPlacement,
  context: PlacementContext
) => getTooltipOrigins(resolveTooltipPlacement(placement, context), context.isRtl)

export type TooltipArrowSide = 'top' | 'bottom' | 'left' | 'right'

export interface TooltipArrowState {
  /** The side of the child the tooltip landed on. */
  side: TooltipArrowSide
  /** Where along the tooltip's own edge the arrow points at the child's middle. */
  offset: number
}

/** Where the tooltip landed, and so which side the arrow is on and where along it. */
export function getTooltipArrow({
  anchorRect,
  surfaceSize,
  top,
  left,
}: AnchoredPlacement): TooltipArrowState {
  const { width, height } = surfaceSize
  if (top + height <= anchorRect.top + 1 || top >= anchorRect.bottom - 1) {
    const side = top + height <= anchorRect.top + 1 ? 'top' : 'bottom'
    const middle = anchorRect.left + anchorRect.width / 2 - left
    return { side, offset: Math.min(Math.max(middle, TOOLTIP_ARROW), width - TOOLTIP_ARROW) }
  }
  const side = left + width <= anchorRect.left + 1 ? 'left' : 'right'
  const middle = anchorRect.top + anchorRect.height / 2 - top
  return { side, offset: Math.min(Math.max(middle, TOOLTIP_ARROW), height - TOOLTIP_ARROW) }
}

/** Whether two arrows are the same, so a placement that changes nothing sets no state. */
export const isSameTooltipArrow = (a: TooltipArrowState | null, b: TooltipArrowState) =>
  a !== null && a.side === b.side && a.offset === b.offset

// --- The group ----------------------------------------------------------------

/** How a tooltip of a group is closed by another; `Event` is the platform's event. */
export type CloseTooltip<Event = unknown> = (event: Event) => void

/** What the tooltips of a group share: the one that is open, and when one last closed. */
export interface TooltipGroupState<Event = unknown> {
  /** Whether a tooltip opening now needs no enter delay. */
  shouldSkipDelay: () => boolean
  /** A tooltip of the group is open: the one before it, still showing, is closed at once. */
  open: (close: CloseTooltip<Event>) => void
  /** Closes the tooltip of the group that is open, if one is. */
  closeActive: (event: Event) => void
  /** A tooltip closed: the window starts, if it was the one open. */
  release: (close: CloseTooltip<Event>) => void
}

/** The state of a group whose window is `skipDelayDuration` milliseconds long. */
export const createTooltipGroupState = <Event = unknown>(
  skipDelayDuration: number
): TooltipGroupState<Event> => {
  let active: CloseTooltip<Event> | null = null
  let closedAt = Number.NEGATIVE_INFINITY
  return {
    shouldSkipDelay: () => active !== null || Date.now() - closedAt < skipDelayDuration,
    open: (close) => {
      active = close
    },
    closeActive: (event) => active?.(event),
    release: (close) => {
      if (active !== close) return
      active = null
      closedAt = Date.now()
    },
  }
}

// The group a theme's `skipDelayDuration` makes of every tooltip under it: one per theme and window.
const themeGroups = new WeakMap<object, Map<number, TooltipGroupState<unknown>>>()

/** The group of every tooltip under `theme`, for its `skipDelayDuration`. */
export const getThemeTooltipGroup = <Event = unknown>(
  theme: object,
  skipDelayDuration: number
): TooltipGroupState<Event> => {
  const byDuration = themeGroups.get(theme) ?? new Map<number, TooltipGroupState<unknown>>()
  themeGroups.set(theme, byDuration)
  const group = byDuration.get(skipDelayDuration) ?? createTooltipGroupState(skipDelayDuration)
  byDuration.set(skipDelayDuration, group)
  // One group serves every platform's event: it only hands the event on.
  return group as unknown as TooltipGroupState<Event>
}

// --- The delays ---------------------------------------------------------------

/** What a tooltip's delays read each time they run: its state as it is then. */
export interface TooltipDelayState<Event = unknown> {
  /** Whether it is shown now. */
  isOpen: boolean
  /** Its controlled `isOpen` - `undefined` leaves it to the tooltip. */
  isOpenProp?: boolean
  /** At a point, a request to open is not honored - `isOpen` alone opens it. */
  isAtPoint: boolean
  onOpen?: (event: Event) => void
  onClose?: (event: Event) => void
  /** The group it is in, if any. */
  group: TooltipGroupState<Event> | null
}

export interface TooltipDelays<Event = unknown> {
  /** Asks to open or close after `delay` milliseconds; the last ask wins. */
  ask: (next: boolean, event: Event, delay: number) => void
  /** Closes it now - its group does, when another of it opens. The same function for its whole life. */
  closeNow: (event: Event) => void
  /** Drops an ask that has not run yet. */
  clear: () => void
}

/**
 * The timers that open and close a tooltip. `read` gives its state as it is when a timer runs, and
 * `setOpen` sets the tooltip's own state, when the app does not control it. A tooltip of a group
 * that opens closes the one still showing, and one that closes starts the group's window.
 */
export function createTooltipDelays<Event = unknown>(
  read: () => TooltipDelayState<Event>,
  setOpen: (open: boolean) => void
): TooltipDelays<Event> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const clear = () => clearTimeout(timer)
  const closeNow = (event: Event) => {
    clear()
    const current = read()
    setOpen(false)
    current.onClose?.(event)
  }
  const ask = (next: boolean, event: Event, delay: number) => {
    clear()
    timer = setTimeout(() => {
      const current = read()
      if (current.isOpen === next) return
      // An open asked for before the tooltip was put at a point is dropped; a close is not.
      if (next && current.isAtPoint) return
      if (current.isOpenProp === undefined) {
        if (next) current.group?.closeActive(event)
        else current.group?.release(closeNow)
        setOpen(next)
      }
      const notify = next ? current.onOpen : current.onClose
      notify?.(event)
    }, delay)
  }
  return { ask, closeNow, clear }
}

// --- The child ----------------------------------------------------------------

/**
 * The name a tooltip gives its child: its `title` as `aria-label`, when the title is text and the
 * child neither is hidden from assistive technology nor has a name of its own.
 */
export function getTooltipChildName(
  title: unknown,
  own: Readonly<Record<string, unknown>>
): { 'aria-label'?: string } {
  const isHidden = own['aria-hidden'] === true || own['aria-hidden'] === 'true'
  const isNamed = Boolean(own['aria-label'] || own['aria-labelledby'])
  return typeof title === 'string' && !isHidden && !isNamed ? { 'aria-label': title } : {}
}

/**
 * What the child's `aria-describedby` is: its own description, and the tooltip's id while it is
 * shown - or, with a persistent description, the id of the hidden copy of the title the whole time.
 */
export function getTooltipDescribedBy({
  own,
  id,
  descriptionId,
  isShown,
  isPersistent,
}: {
  own: string | undefined
  id: string
  descriptionId: string
  isShown: boolean
  isPersistent: boolean
}): string | undefined {
  if (isPersistent) return [own, descriptionId].filter(Boolean).join(' ')
  return [own, isShown ? id : undefined].filter(Boolean).join(' ') || undefined
}

/** Whether a title is something to show: not nothing, and not empty text. */
export const hasTooltipTitle = (title: unknown) =>
  title !== undefined && title !== null && title !== ''

/** Keyboard focus - not a press with the pointer - is what a tooltip answers. */
export function isTooltipKeyboardFocus(target: EventTarget | null): boolean {
  try {
    return (target as Element).matches(':focus-visible')
  } catch {
    // A browser with no :focus-visible takes every focus as keyboard focus.
    return true
  }
}
