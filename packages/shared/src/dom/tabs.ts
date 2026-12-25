import { isRtl } from './isRtl'
import type { PopoverPosition } from '../props/Popover'
import type { TabValue } from '../props/Tabs'
import type { Theme } from '../theme/themes'

// What a row of tabs does that has nothing to do with a framework: the ids that link a tab to its
// panel, the tab a key moves to, the tab in the page's tab order, the tabs that fit, the indicator's
// place and the scrolling of the row. Each platform renders the row and hands it its events.

// --- The ids --------------------------------------------------------------------

/** A tab's DOM id - what its panel's `aria-labelledby` names. */
export const getTabId = (baseId: string, value: TabValue): string => `${baseId}-tab-${value}`

/** A panel's DOM id - what its tab's `aria-controls` names. */
export const getPanelId = (baseId: string, value: TabValue): string => `${baseId}-panel-${value}`

// --- The tabs, as read from the children ------------------------------------------

/**
 * What the row knows of a tab from its props: its value, and what its row of the overflow menu shows -
 * with the rows of the tab's own menu, which open from it there as a submenu.
 */
export interface TabEntry<Node = unknown, Items = unknown> {
  value: TabValue
  disabled: boolean
  label?: Node
  icon?: Node
  closeLabel?: string
  contextMenuItems?: Items
  color?: keyof Theme['palette']
  size?: keyof Theme['sizes']
}

/** The one tab in the page's tab order: the selected tab, or else the first enabled one. */
export const getFocusableValue = (
  tabs: readonly Pick<TabEntry, 'value' | 'disabled'>[],
  selectedValue: TabValue | null
): TabValue | null => {
  const enabled = tabs.filter((tab) => !tab.disabled)
  return enabled.find((tab) => tab.value === selectedValue)?.value ?? enabled[0]?.value ?? null
}

/** The largest of a row's padding steps - none for a row without tabs. */
export const getLargestSpace = <Step extends string | number>(steps: Step[]): Step | undefined =>
  steps.reduce<Step | undefined>(
    (largest, step) => (largest === undefined || Number(step) > Number(largest) ? step : largest),
    undefined
  )

// --- The keys -------------------------------------------------------------------

export type TabStep = 'next' | 'previous' | 'first' | 'last'

/** A tab the keys can reach: not disabled. */
export const isTabEnabled = (tab: HTMLElement): boolean =>
  tab.getAttribute('aria-disabled') !== 'true'

/**
 * The enabled tab a key moves focus to from `current`. Disabled tabs are skipped, and
 * `next` past the last tab comes round to the first (and `previous` the other way).
 */
export function getNextTab(
  tabs: HTMLElement[],
  current: Element | null,
  step: TabStep
): HTMLElement | undefined {
  const enabled = tabs.filter(isTabEnabled)
  if (step === 'first') return enabled[0]
  if (step === 'last') return enabled.at(-1)
  const index = enabled.indexOf(current as HTMLElement)
  if (index === -1) return step === 'next' ? enabled[0] : enabled.at(-1)
  const offset = step === 'next' ? 1 : -1
  return enabled.at((index + offset) % enabled.length)
}

const STEP_BY_KEY: Record<string, TabStep> = { Home: 'first', End: 'last' }

/**
 * The step a key takes along a row (or down a column): the arrows of its orientation - mirrored right
 * to left across a row - Home and End. None for any other key.
 */
export function getTabStep(key: string, isVertical: boolean, isRightToLeft: boolean) {
  const forward = isRightToLeft ? 'ArrowLeft' : 'ArrowRight'
  const backward = isRightToLeft ? 'ArrowRight' : 'ArrowLeft'
  if (key === (isVertical ? 'ArrowDown' : forward)) return 'next'
  if (key === (isVertical ? 'ArrowUp' : backward)) return 'previous'
  return STEP_BY_KEY[key] as TabStep | undefined
}

/**
 * Moves focus between the tabs of `list` for a key pressed on one of them, and says whether it did.
 * The keys are a tab's (`data-tab`): a tab's secondary action - a menu, a field - keeps its own.
 */
export function moveTabFocus(list: HTMLElement, event: KeyboardEvent, isVertical: boolean) {
  if ((event.target as HTMLElement).dataset.tab === undefined) return false
  const step = getTabStep(event.key, isVertical, isRtl(list))
  if (!step) return false
  const target = getNextTab(
    Array.from(list.querySelectorAll<HTMLElement>('[data-tab]')),
    list.ownerDocument.activeElement,
    step
  )
  event.preventDefault()
  target?.focus()
  return true
}

// --- Closing a tab -----------------------------------------------------------------

/** The part of a mouse event a tab's close reads. */
interface MouseButtonEvent {
  button: number
  preventDefault: () => void
}

/**
 * The middle button closes a closable tab, as an editor's does: its press is held back (no autoscroll)
 * and its click closes the tab. The handlers of the tab's element; none for a tab that does not close.
 */
export const middleClickClose = (close: (() => void) | undefined) =>
  close === undefined
    ? {}
    : {
        onMouseDown: (event: MouseButtonEvent) => {
          if (event.button === 1) event.preventDefault()
        },
        onAuxClick: (event: MouseButtonEvent) => {
          if (event.button === 1) close()
        },
      }

/**
 * Delete on a row of a row's menu of the tabs that don't fit: the row's tab (its `data-value`) closes
 * when it is closable. `false` for a row whose tab is not, which leaves the key to the browser.
 */
export const deleteOverflowRow =
  <Node>(hidden: readonly TabEntry<Node>[], close: ((value: TabValue) => void) | undefined) =>
  (event: { target: unknown }): false | void => {
    const row = (event.target as HTMLElement).dataset.value
    const tab = hidden.find((entry) => String(entry.value) === row)
    if (tab?.closeLabel === undefined) return false
    close?.(tab.value)
  }

// --- A tab's menu -----------------------------------------------------------------

/**
 * Where a tab's menu opens from what opened it - the focused tab, or the menu's button: at its bottom
 * start corner, a point of the window (as a context menu opens from the keyboard). The window's corner
 * for what is no element.
 */
export function tabMenuPoint(opener: EventTarget | null): PopoverPosition {
  if (!(opener instanceof Element)) return { top: 0, left: 0 }
  const { bottom, left } = opener.getBoundingClientRect()
  return { top: bottom, left }
}

// --- The tabs that fit ------------------------------------------------------------

/**
 * The tabs that don't fit **whole** in `room` pixels along the row, with `gap` between them -
 * the ones its menu lists. The selected tab counts first, then the others in order while the
 * next still fits; the first that doesn't ends the row, and every one after it goes too, even a
 * later short one, so the row never reads out of order. A tab not measured yet counts as nothing,
 * so it is drawn and measured. With no room measured - nothing laid out - every tab fits.
 */
export const fitTabs = (
  values: readonly TabValue[],
  selected: TabValue | null,
  sizes: ReadonlyMap<TabValue, number>,
  room: number,
  gap: number
): TabValue[] => {
  if (room <= 0) return []
  const sizeOf = (value: TabValue) => sizes.get(value) ?? 0
  const shown = new Set<TabValue>()
  let used = 0
  if (selected !== null && values.includes(selected)) {
    shown.add(selected)
    used = sizeOf(selected)
  }
  for (const value of values) {
    if (value === selected) continue
    const next = used + (shown.size > 0 ? gap : 0) + sizeOf(value)
    if (next > room) break
    shown.add(value)
    used = next
  }
  return values.filter((value) => !shown.has(value))
}

const px = (value: string) => Number.parseFloat(value) || 0

/**
 * Measures each drawn tab of `list` along the row (its `data-tab-value` root) into `sizes`, so a tab
 * put in the menu keeps its size and comes back when the room grows, and says which tabs don't fit.
 * The room is the list's size less its padding, and the gap its own, so the row's own content and the
 * menu's button take their room first. Every drawn tab is one of `values`.
 */
export function measureTabsOverflow(
  list: HTMLElement,
  values: readonly TabValue[],
  selected: TabValue | null,
  sizes: Map<TabValue, number>,
  isVertical: boolean
): TabValue[] {
  const valueOf = new Map(values.map((value) => [String(value), value]))
  for (const tab of list.querySelectorAll<HTMLElement>('[data-tab-value]')) {
    const box = tab.getBoundingClientRect()
    sizes.set(valueOf.get(tab.dataset.tabValue!)!, isVertical ? box.height : box.width)
  }
  const style = getComputedStyle(list)
  const room = isVertical
    ? list.clientHeight - px(style.paddingTop) - px(style.paddingBottom)
    : list.clientWidth - px(style.paddingLeft) - px(style.paddingRight)
  const gap = px(isVertical ? style.rowGap : style.columnGap)
  return fitTabs(values, selected, sizes, room, gap)
}

/** Whether two lists of values are the same, in order. */
export const isSameTabs = (before: readonly TabValue[], after: readonly TabValue[]): boolean =>
  before.length === after.length && before.every((value, at) => value === after[at])

// --- The indicator ----------------------------------------------------------------

/** How the indicator's box moves: along the list by `shift`, and to `scale` times its own length. */
export interface TabsIndicatorMove {
  shift: number
  scale: number
}

/**
 * The move that takes an indicator whose box is `room` long, at the start of the list, over the
 * stretch `start` to `start + length` of the list: scaled about its middle to `length`, then shifted
 * by as much as that middle is from the stretch's. A stretch of `left: L; right: R`, in parts of the
 * room, is `translate((L - R) / 2) scale(1 - L - R)`. Both are linear in the stretch's edges, so a
 * move from one stretch to another passes over the same stretches as moving the edges did.
 */
export const tabsIndicatorMove = (
  start: number,
  length: number,
  room: number
): TabsIndicatorMove => ({ shift: start + (length - room) / 2, scale: length / room })

/** The length of the web's indicator box, in pixels: the move scales it to the selected tab's. */
export const TABS_INDICATOR_LENGTH = 1

/**
 * How far `element` is from the padding edge of `list` - the box an indicator is placed in - along
 * the row (from the left) or down a column: its offset from each positioned box it sits in, and each
 * box's border, up to the list. Transforms aside, as the offsets are.
 */
function offsetIn(list: HTMLElement, element: HTMLElement, isVertical: boolean): number {
  let at = 0
  let node: HTMLElement | null = element
  while (node && node !== list) {
    at += isVertical ? node.offsetTop : node.offsetLeft
    const parent = node.offsetParent as HTMLElement | null
    if (parent && parent !== list) at += isVertical ? parent.clientTop : parent.clientLeft
    node = parent
  }
  return at
}

/**
 * The tab itself of the selected tab of `list` (`data-tab-selected`): its `data-tab` element, the label
 * or the control, without the buttons beside it in the same root (its menu's, its close). The root
 * itself when it is the tab; `null` while no tab is selected.
 */
export function selectedTabOf(list: HTMLElement): HTMLElement | null {
  const root = list.querySelector<HTMLElement>('[data-tab-selected]')
  return root?.querySelector<HTMLElement>('[data-tab]') ?? root
}

/**
 * Places the indicator under (or beside) the selected tab of `list` (`data-tab-selected`), measured
 * after layout, by giving `move` its move - or hides it while no tab is selected. It spans the tab
 * itself (`selectedTabOf`): the buttons beside it - its menu's, its close - are not under the line. The
 * box is `TABS_INDICATOR_LENGTH` long, at the list's start edge (its top down a column).
 */
export function placeTabsIndicator(
  indicator: HTMLElement,
  list: HTMLElement,
  isVertical: boolean,
  move: (to: TabsIndicatorMove) => void
) {
  const tab = selectedTabOf(list)
  if (!tab) {
    indicator.style.display = 'none'
    return
  }
  const length = isVertical ? tab.offsetHeight : tab.offsetWidth
  // A row's is placed from the list's start edge - the right, right to left - by the tabs before the
  // selected one, which is the same length in both directions: a direction set after this with no
  // render (an app's `dir`, a page that sets its own after its children) or a list that grows keeps
  // the line under its tab.
  const left = offsetIn(list, tab, isVertical)
  const start = isVertical || !isRtl(list) ? left : list.clientWidth - left - length
  // Written after every read, so the line is shown in its place at once, with no move from where it
  // stood hidden.
  move(tabsIndicatorMove(start, length, TABS_INDICATOR_LENGTH))
  indicator.style.display = 'block'
}

/** What follows the sizes the indicator is placed by: `follow` after each render, `stop` at the end. */
export interface TabsIndicatorWatch {
  /** Watches the selected tab of now, in place of the one before. */
  follow: () => void
  /** Watches nothing more. */
  stop: () => void
}

const WATCHING_NOTHING: TabsIndicatorWatch = { follow: () => {}, stop: () => {} }

/**
 * Calls `place` whenever `list` or its selected tab (`selectedTabOf`) changes size with no render: a
 * web font that arrives late, a container that resizes. `follow` moves the watch to the tab selected
 * after a render. Nothing where there is no `ResizeObserver` (a server).
 */
export function watchTabsIndicator(list: HTMLElement, place: () => void): TabsIndicatorWatch {
  if (typeof ResizeObserver === 'undefined') return WATCHING_NOTHING
  const observer = new ResizeObserver(() => place())
  observer.observe(list)
  let watched: HTMLElement | null = null
  return {
    follow: () => {
      const tab = selectedTabOf(list)
      if (tab === watched) return
      if (watched) observer.unobserve(watched)
      if (tab) observer.observe(tab)
      watched = tab
    },
    stop: () => observer.disconnect(),
  }
}

// --- Scrolling --------------------------------------------------------------------

/** Where a scrolling list stands. */
export interface TabsScrollState {
  /** Some tabs don't fit - the list scrolls. */
  isOverflowing: boolean
  /** Tabs are out of view before the start edge. */
  canScrollStart: boolean
  /** Tabs are out of view past the end edge. */
  canScrollEnd: boolean
}

/** A list that does not scroll. */
export const TABS_AT_REST: TabsScrollState = {
  isOverflowing: false,
  canScrollStart: false,
  canScrollEnd: false,
}

/** Where a scrolling list stands, its start edge first whatever the direction. */
export function readScroll(list: HTMLElement, isVertical: boolean): TabsScrollState {
  const size = isVertical ? list.clientHeight : list.clientWidth
  const total = isVertical ? list.scrollHeight : list.scrollWidth
  // Right to left, the scroll offset counts down from 0 at the start edge.
  const offset = Math.abs(isVertical ? list.scrollTop : list.scrollLeft)
  return {
    isOverflowing: total > size,
    canScrollStart: offset > 0,
    // A pixel of slack: zoom and fractional sizes leave the end a hair short.
    canScrollEnd: offset + size < total - 1,
  }
}

/** Whether two readings of a list are the same. */
export const isSameScroll = (before: TabsScrollState, after: TabsScrollState): boolean =>
  before.isOverflowing === after.isOverflowing &&
  before.canScrollStart === after.canScrollStart &&
  before.canScrollEnd === after.canScrollEnd

/** Scrolls the list a view's worth toward its start (`-1`) or end (`1`). */
export function scrollTabsByView(list: HTMLElement, direction: -1 | 1, isVertical: boolean) {
  const view = list.ownerDocument.defaultView
  const isReduced = view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  // Toward the end is leftward right to left.
  const sign = !isVertical && isRtl(list) ? -direction : direction
  const distance = sign * (isVertical ? list.clientHeight : list.clientWidth)
  list.scrollBy({
    [isVertical ? 'top' : 'left']: distance,
    behavior: isReduced ? 'auto' : 'smooth',
  })
}

/** How far a span lies past the edge of the view it should be in: negative before it, 0 inside it. */
export const overshoot = (
  start: number,
  end: number,
  viewStart: number,
  viewEnd: number
): number => {
  if (start < viewStart) return start - viewStart
  return Math.max(end - viewEnd, 0)
}

/**
 * Brings the selected tab of a scrolling row fully into view - by scrolling the row alone:
 * `scrollIntoView` would scroll the page to the row as well.
 */
export function scrollSelectedTabIntoView(row: HTMLElement, isVertical: boolean) {
  const selected = row.querySelector<HTMLElement>('[data-tab-selected]')
  if (!selected) return
  const rowBox = row.getBoundingClientRect()
  const tabBox = selected.getBoundingClientRect()
  if (isVertical) {
    row.scrollTop += overshoot(tabBox.top, tabBox.bottom, rowBox.top, rowBox.bottom)
  } else {
    row.scrollLeft += overshoot(tabBox.left, tabBox.right, rowBox.left, rowBox.right)
  }
}
