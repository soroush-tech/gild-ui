import { dir } from '@umber-style/rtl'
import { fabMenuIsRow, type FabMenuLayout } from '@gild-ui/shared/styles/FabMenu'
import type { LiveNumber } from '../base'
import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'

/** The layout of each direction the page may read in: the room each side of the trigger is the window's. */
export interface FabMenuLayouts<Layout = FabMenuLayout> {
  ltr: Layout
  rtl: Layout
}

/**
 * A layout as the list draws it: the room a column has, measured again on every scroll and resize
 * while open, a live value on the web, so the list is one class however it changes; the number on a
 * phone.
 */
export interface FabMenuLiveLayout extends Omit<FabMenuLayout, 'maxWidth' | 'maxHeight'> {
  maxWidth?: LiveNumber
  maxHeight?: LiveNumber
}

/** What the list's styles read. */
export interface FabMenuListStyleProps {
  layouts: FabMenuLayouts<FabMenuLiveLayout>
}

type Values = Record<string, string | number>

/**
 * The root: the trigger's own box, in a row. The actions are placed against it, out of the flow, so the
 * page holds only the trigger; on a phone it is no wider than the trigger in a column of views either.
 */
export const fabMenuRootStyles: SharedStyleObject = {
  position: 'relative',
  flexDirection: 'row',
  web: { display: 'inline-flex' },
  native: { alignSelf: 'flex-start' },
}

/**
 * One layout's place against the trigger: a column above or below it, along its start or end edge, or a
 * row beside it, level with it, a space step clear of it (`'100%'` and a margin). A column is no wider
 * than the room it has; on the web, no taller either, so it scrolls, with room for the focus ring.
 */
const placed = (
  theme: StyleTheme,
  { direction, align, maxWidth, maxHeight }: FabMenuLiveLayout
): { shared: Values; web: Values; native: Values } => {
  const step = theme.space[1]
  if (fabMenuIsRow(direction)) {
    // A row to the page's start of the trigger, or to its end: its first action the farthest on the
    // start side, the nearest on the end side, in either direction.
    const side = direction === 'left' ? 'End' : 'Start'
    return {
      shared: {
        flexDirection: 'row',
        top: 0,
        bottom: 0,
        alignItems: 'center',
        [`insetInline${side}`]: '100%',
        [`marginInline${side}`]: step,
      },
      web: {},
      native: {},
    }
  }
  const ring = theme.space[0.5]
  return {
    shared: {
      flexDirection: 'column',
      [direction === 'up' ? 'bottom' : 'top']: '100%',
      [direction === 'up' ? 'marginBottom' : 'marginTop']: step,
      [align === 'end' ? 'insetInlineEnd' : 'insetInlineStart']: 0,
      alignItems: align === 'end' ? 'flex-end' : 'flex-start',
    },
    web: {
      ...(maxWidth !== undefined && { maxWidth: pixels(maxWidth) }),
      ...(maxHeight !== undefined && {
        maxHeight: pixels(maxHeight),
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        scrollbarWidth: 'thin',
        paddingTop: ring,
        paddingRight: ring,
        paddingBottom: ring,
        paddingLeft: ring,
      }),
    },
    // A phone's room is the number itself (`useLiveNumber`), never a live value.
    native: maxWidth === undefined ? {} : { maxWidth: maxWidth as number },
  }
}

/** A length in pixels on the web, from a CSS variable that holds the number. */
const pixels = (value: LiveNumber) => `calc(${value} * 1px)`

/** The values of both directions as one: a value the two share as it is, else each under its `dir()`. */
const byDirection = (ltr: Values, rtl: Values): Values =>
  Object.fromEntries(
    [...new Set([...Object.keys(ltr), ...Object.keys(rtl)])].map((key) => [
      key,
      ltr[key] === rtl[key]
        ? ltr[key]
        : dir({ ...(key in ltr && { ltr: ltr[key] }), ...(key in rtl && { rtl: rtl[key] }) }),
    ])
  )

/**
 * The list of actions, placed by the layout of the direction the page reads in (`dir()`), so no
 * direction is read to draw it. As wide as its widest action on the web, or all of them in a row, not as
 * the trigger it is placed beside.
 */
export const fabMenuListStyles: SharedStyleFunction<StyleTheme, FabMenuListStyleProps> = ({
  theme,
  layouts,
}) => {
  const ltr = placed(theme, layouts.ltr)
  const rtl = placed(theme, layouts.rtl)
  return {
    position: 'absolute',
    gap: theme.space[1],
    ...byDirection(ltr.shared, rtl.shared),
    web: { display: 'flex', width: 'max-content', ...byDirection(ltr.web, rtl.web) },
    native: byDirection(ltr.native, rtl.native),
  } as SharedStyleObject
}
