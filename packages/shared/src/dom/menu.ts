import type { MenuAlign, MenuPlacement } from '../props/Menu'
import type {
  AnchoredPlacement,
  PlacementContext,
  PlacementOrigins,
  PlacementRect,
} from './anchoredPlacement'

// What a menu does that has nothing to do with a framework: where its lists open, the rows a list owns
// and the one a key moves to, type-ahead, and the keys that open, leave and step. Each platform renders
// the menu and hands it its events.

// --- Where a list opens ---------------------------------------------------------

/**
 * The anchor and transform origins `computePopoverPosition` places a list with. `align` is logical -
 * in a right-to-left page `start` is the right edge. Below its trigger, the list lines up with that
 * edge; beside its row, it opens past the row's other edge (to the right for a start-aligned menu in a
 * left-to-right page). The placement flips to the other side on its own where the window has no room.
 */
export function getMenuOrigins(
  placement: MenuPlacement,
  align: MenuAlign,
  isRtl: boolean
): PlacementOrigins {
  const isStartLeft = (align === 'start') !== isRtl
  const edge = isStartLeft ? 'left' : 'right'
  if (placement === 'below') {
    return {
      anchorOrigin: { vertical: 'bottom', horizontal: edge },
      transformOrigin: { vertical: 'top', horizontal: edge },
    }
  }
  return {
    anchorOrigin: { vertical: 'top', horizontal: isStartLeft ? 'right' : 'left' },
    transformOrigin: { vertical: 'top', horizontal: edge },
  }
}

/**
 * Whether a list `width` wide fits on either side of its row and still keeps `margin` from the
 * window's edges - so a submenu can open beside the row at all.
 */
export function hasRoomBeside(
  anchorRect: Pick<PlacementRect, 'left' | 'width'>,
  width: number,
  viewportWidth: number,
  margin: number
): boolean {
  const roomBefore = anchorRect.left - margin
  const roomAfter = viewportWidth - margin - (anchorRect.left + anchorRect.width)
  return width <= Math.max(roomBefore, roomAfter)
}

/** Whether a list beside its row has room on neither side, and so opens under (or over) it instead. */
export const isMenuCramped = (
  placement: MenuPlacement,
  { anchorRect, surfaceSize, viewport }: PlacementContext,
  margin: number
) => placement === 'beside' && !hasRoomBeside(anchorRect, surfaceSize.width, viewport.width, margin)

/** The origins a list is placed with in its context: under its row when there is no room beside it. */
export const getMenuPlacementOrigins = (
  placement: MenuPlacement,
  align: MenuAlign,
  margin: number,
  context: PlacementContext
) =>
  getMenuOrigins(
    isMenuCramped(placement, context, margin) ? 'below' : placement,
    align,
    context.isRtl
  )

/**
 * Whether a list beside its row opened on the other side for want of room: its own submenus then go
 * on that way - away from the menu, not back over it.
 */
export function isMenuFlipped(
  placement: MenuPlacement,
  align: MenuAlign,
  margin: number,
  placed: AnchoredPlacement
): boolean {
  if (placement !== 'beside') return false
  const { anchorRect, surfaceSize, left, isRtl } = placed
  const isOpeningRight = left + surfaceSize.width / 2 > anchorRect.left + anchorRect.width / 2
  const isRightPreferred = (align === 'start') !== isRtl
  return !isMenuCramped(placement, placed, margin) && isOpeningRight !== isRightPreferred
}

/** The other edge: where a flipped list's submenus line up. */
export const flipMenuAlign = (align: MenuAlign): MenuAlign => (align === 'start' ? 'end' : 'start')

// --- The rows of a list -----------------------------------------------------------

const ROW_SELECTOR = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]'

/**
 * The rows that belong to `list` itself, in document order. A nested submenu is a `role="menu"` of its
 * own inside the list, so a row counts only when its nearest `role="menu"` is `list` - no per-list
 * index state is kept anywhere.
 */
export function getOwnRows(list: HTMLElement): HTMLElement[] {
  return Array.from(list.querySelectorAll<HTMLElement>(ROW_SELECTOR)).filter(
    (row) => row.closest('[role="menu"]') === list
  )
}

/** Whether a row can take focus and be chosen. */
export function isRowEnabled(row: HTMLElement): boolean {
  return row.getAttribute('aria-disabled') !== 'true'
}

export type RowStep = 'next' | 'previous' | 'first' | 'last'

/**
 * The enabled row a key moves to from `current` (which may be absent from `rows`, as when focus is
 * still on the list itself). Disabled rows are skipped; `shouldWrap` carries `next` past the last row
 * to the first and `previous` before the first to the last.
 */
export function getNextRow(
  rows: HTMLElement[],
  current: Element | null,
  step: RowStep,
  shouldWrap: boolean
): HTMLElement | undefined {
  const enabled = rows.filter(isRowEnabled)
  if (step === 'first') return enabled[0]
  if (step === 'last') return enabled.at(-1)
  const index = enabled.indexOf(current as HTMLElement)
  if (index === -1) return step === 'next' ? enabled[0] : enabled.at(-1)
  const offset = step === 'next' ? 1 : -1
  const target = index + offset
  if (target >= 0 && target < enabled.length) return enabled[target]
  if (!shouldWrap) return undefined
  return target < 0 ? enabled.at(-1) : enabled[0]
}

/** A row's label text, without its icon, shortcut or note. */
export function getRowText(row: HTMLElement): string {
  const label = row.querySelector('[data-menu-label]') ?? row
  // Only documents and doctypes have a null textContent; an element's is always a string.
  return (label.textContent as string).trim().toLowerCase()
}

/**
 * The row type-ahead moves to. One key typed again and again (`r`, `r`, `r`) cycles through the rows
 * starting with it; distinct keys typed together (`re`) build a prefix, matched from the current row
 * onward so typing on stays where it is while it matches.
 */
export function findRowByText(
  rows: HTMLElement[],
  current: Element | null,
  typed: string
): HTMLElement | undefined {
  const enabled = rows.filter(isRowEnabled)
  const query = typed.toLowerCase()
  const isRepeating = [...query].every((key) => key === query[0])
  const start = enabled.indexOf(current as HTMLElement)
  // A repeated key starts after the current row; a prefix includes it.
  const from = isRepeating ? start + 1 : Math.max(start, 0)
  const ordered = [...enabled.slice(from), ...enabled.slice(0, from)]
  const prefix = isRepeating ? query[0] : query
  return ordered.find((row) => getRowText(row).startsWith(prefix))
}

// --- The keys ---------------------------------------------------------------------

/** The step each key of a list takes. */
export const MENU_STEP_BY_KEY: Readonly<Record<string, RowStep>> = {
  ArrowDown: 'next',
  ArrowUp: 'previous',
  Home: 'first',
  End: 'last',
}

/** Keys typed within this many milliseconds build one type-ahead query. */
export const MENU_TYPEAHEAD_TIMEOUT = 500

/** The keys of an event that the keys of a menu read. */
export interface MenuKey {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  altKey?: boolean
  shiftKey?: boolean
}

/** A key that types a character: one that type-ahead reads. */
export const isPrintableKey = (event: MenuKey) =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey

/** The keys that open a context menu from the keyboard: the context-menu key, or Shift+F10. */
export const isContextMenuKey = (event: MenuKey) =>
  event.key === 'ContextMenu' || (event.key === 'F10' && Boolean(event.shiftKey))

/** A key that opens a closed menu from its trigger. */
export const isMenuOpenKey = (key: string) => key === 'ArrowDown' || key === 'ArrowUp'

/** The key that goes into a row's submenu: Right, or Left right to left. */
export const menuInwardKey = (isRtl: boolean) => (isRtl ? 'ArrowLeft' : 'ArrowRight')

/** The key that comes back out of a submenu to its row: Left, or Right right to left. */
export const menuOutwardKey = (isRtl: boolean) => (isRtl ? 'ArrowRight' : 'ArrowLeft')

/** The step a menu bar takes for Left or Right: swapped right to left. */
export const getMenuStep = (key: 'ArrowLeft' | 'ArrowRight', isRtl: boolean): -1 | 1 => {
  const step = key === 'ArrowRight' ? 1 : -1
  return isRtl ? (-step as -1 | 1) : step
}

/**
 * The type-ahead of a list: each printable key builds on the query when it comes soon after the last,
 * or starts a new one. Returns the query to match.
 */
export function createTypeahead(now: () => number = () => Date.now()) {
  let keys = ''
  let time = 0
  return (key: string) => {
    const at = now()
    const isFresh = at - time > MENU_TYPEAHEAD_TIMEOUT
    keys = (isFresh ? '' : keys) + key
    time = at
    return keys
  }
}

/**
 * What a key does in a list: the row it moves focus to, if any, and whether the list took the key.
 * `typeahead` builds the query of a printable key.
 */
export function getMenuKeyTarget(
  event: MenuKey,
  rows: HTMLElement[],
  current: Element | null,
  shouldWrap: boolean,
  typeahead: (key: string) => string
): { target?: HTMLElement; isHandled: boolean } {
  const step = MENU_STEP_BY_KEY[event.key]
  if (step) return { target: getNextRow(rows, current, step, shouldWrap), isHandled: true }
  if (!isPrintableKey(event)) return { isHandled: false }
  const target = findRowByText(rows, current, typeahead(event.key))
  return { target, isHandled: target !== undefined }
}

/** The row a list focuses as it opens: its checked row, or its first enabled one. */
export function getMenuAutoFocusRow(list: HTMLElement): HTMLElement | undefined {
  const rows = getOwnRows(list).filter(isRowEnabled)
  return rows.find((row) => row.getAttribute('aria-checked') === 'true') ?? rows[0]
}
