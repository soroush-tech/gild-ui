import { keep } from '@umber-style/rtl'
import type { TabsOrientation, TabsVariant } from '@gild-ui/shared/props/Tabs'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  alpha,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '#src/engine/styleEngine'
import { focusRing, namesStates, onState } from '#src/style/states'
import type { LiveNumber } from '#src/base'

type Palette = keyof Theme['palette']

/** The row's look, which each of its pieces reads. */
export interface TabsStyleProps {
  variant: TabsVariant
  /** The row's line: the selected tab's colour. */
  color: Palette
  orientation: TabsOrientation
  fullWidth: boolean
  hasDivider: boolean
}

/** The tonal look's radius: a pill, for the container and the selected tab. */
export const TONAL_RADIUS = 999

/** The divider's colour: the accent in the enclosed look, which outlines the selected tab in it too. */
export const dividerColor = (theme: StyleTheme, variant: TabsVariant, color: Palette): string =>
  variant === 'enclosed' ? theme.palette[color].main : (theme.border.light as string)

/**
 * The divider: the row's border along its foot (a column's end side), under its own content too, in
 * the accent in the enclosed look. A border on both platforms: the tabs sit on it.
 */
const dividerStyles = (theme: StyleTheme, isVertical: boolean, line: string): SharedStyleObject => {
  const thin = theme.borderWidths.thin
  if (!isVertical)
    return {
      borderStyle: 'solid',
      borderTopWidth: 0,
      borderLeftWidth: 0,
      borderRightWidth: 0,
      borderBottomWidth: thin,
      borderBottomColor: line,
    }
  return {
    borderStyle: 'solid',
    borderTopWidth: 0,
    borderBottomWidth: 0,
    web: { borderInlineStartWidth: 0, borderInlineEndWidth: thin, borderInlineEndColor: line },
    native: { borderStartWidth: 0, borderEndWidth: thin, borderEndColor: line },
  }
}

/** The root: a row (or a column) of the start content, the tabs and the end content. */
export const tabsRootStyles: SharedStyleFunction<StyleTheme, TabsStyleProps> = ({
  theme,
  orientation,
  variant,
  color,
  hasDivider,
}) => {
  const isVertical = orientation === 'vertical'
  return {
    display: 'flex',
    flexDirection: isVertical ? 'column' : 'row',
    alignItems: 'stretch',
    minWidth: 0,
    // The tonal container: a rounded ground (the `bg` prop takes its place) the tabs fill.
    // One value, so the space props (`p`) take its place on a phone too, where a side would beat them.
    ...(variant === 'tonal' && {
      padding: theme.space[0.5],
      borderRadius: TONAL_RADIUS,
      backgroundColor: theme.background.secondary,
    }),
    ...(hasDivider && dividerStyles(theme, isVertical, dividerColor(theme, variant, color))),
  }
}

/** What the list reads beside the row's look. */
export interface TabsListStyleProps extends TabsStyleProps {
  isCentered: boolean
  /** In a scroll view: as long as its tabs, and at least as long as the view. */
  isScrolling: boolean
  /** The tabs that don't fit go to a menu, on the web: what's left is clipped, never scrolled. */
  isFitting: boolean
}

/** The list of tabs, which the indicator is placed in. */
export const tabsListStyles: SharedStyleFunction<StyleTheme, TabsListStyleProps> = ({
  theme,
  orientation,
  variant,
  isCentered,
  isScrolling,
  isFitting,
}) => {
  const isVertical = orientation === 'vertical'
  return {
    position: 'relative',
    display: 'flex',
    flexDirection: isVertical ? 'column' : 'row',
    justifyContent: isCentered ? 'center' : 'flex-start',
    gap: variant === 'boxed' || variant === 'tonal' ? theme.space[0.5] : 0,
    flexGrow: 1,
    ...(!isScrolling && { flexShrink: 1, flexBasis: '0%', minWidth: 0 }),
    web: {
      ...(isScrolling &&
        (isVertical ? { minHeight: '100%' } : { minWidth: '100%', width: 'max-content' })),
      // A selected tab larger than the room alone is cut by the list rather than put away: the web's
      // menu (a phone's row scrolls).
      ...(isFitting && { overflow: 'hidden' }),
    },
  }
}

/** The box that scrolls the list: as long as the room the row leaves it. */
export const tabsScrollerStyles: SharedStyleObject = { flexGrow: 1, flexShrink: 1, minWidth: 0 }

/**
 * How the indicator's box, as long as the list, is moved over the selected tab (`tabsIndicatorMove`):
 * each number a live value on the web, so the indicator is one class wherever it goes; the number on a
 * phone.
 */
export interface TabsIndicatorMove {
  /** How far the box is shifted along the list, in pixels. */
  shift: LiveNumber
  /** How many times its own length the box is drawn. */
  scale: LiveNumber
}

/** What the indicator reads: how its box is moved over the selected tab. */
export interface TabsIndicatorStyleProps extends Pick<TabsStyleProps, 'color' | 'orientation'> {
  move: TabsIndicatorMove
}

/** A length in pixels on the web, from a CSS variable that holds the number. */
const pixels = (value: LiveNumber) => `calc(${value} * 1px)`

/**
 * The move of the underline, in an object style: named there, the transition makes a phone's binding draw
 * the indicator as an animated view from its first render, so its first move does not mount it again.
 */
export const tabsIndicatorMotion: SharedStyleObject = {
  position: 'absolute',
  pointerEvents: 'none',
  ...transition({ property: 'transform', duration: 150, easing: 'ease' }),
}

/**
 * The underline: under the selected tab (beside it at its end side, down a column). Its box is as long
 * as the list, and a transform alone moves and stretches it over the tab, which lays nothing out again
 * on a frame. The tab's place is told from the list's left edge on both platforms, right to left too,
 * and the box is the same from either side, so the move is kept as it is (`keep()`). It moves to a new
 * place over a short time (`tabsIndicatorMotion`): on the web, and on a phone through the engine's
 * motion (`configure({ animated })`), at once without it. On the web the move reads CSS variables, so the
 * indicator's class stays the same as it moves.
 */
export const tabsIndicatorStyles: SharedStyleFunction<StyleTheme, TabsIndicatorStyleProps> = ({
  theme,
  color,
  orientation,
  move,
}) => {
  const thickness = theme.borderWidths.base
  const isVertical = orientation === 'vertical'
  const across: SharedStyleObject = isVertical
    ? { top: 0, bottom: 0, insetInlineEnd: 0, width: thickness }
    : { left: 0, right: 0, bottom: 0, height: thickness }
  // A phone's move is the numbers themselves (`useLiveNumber`), never live values.
  const { shift, scale } = move as { shift: number; scale: number }
  return {
    backgroundColor: theme.palette[color].main,
    ...across,
    web: {
      transform: keep(
        isVertical
          ? `translateY(${pixels(move.shift)}) scaleY(${move.scale})`
          : `translateX(${pixels(move.shift)}) scaleX(${move.scale})`
      ),
      '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
    },
    native: {
      transform: keep(
        (isVertical
          ? [{ translateY: shift }, { scaleY: scale }]
          : [{ translateX: shift }, { scaleX: scale }]) as never
      ),
    },
  }
}

/** What the row's own content reads. */
export type TabsContentStyleProps = Pick<TabsStyleProps, 'orientation'>

// The row's own content keeps a space between itself and the tabs - before them, after them - along the
// row, or down a column. Padding, not margin, so the divider runs on under the space.
/** The row's own content before the tabs. */
export const tabsStartContentStyles: SharedStyleFunction<StyleTheme, TabsContentStyleProps> = ({
  theme,
  orientation,
}) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  flexShrink: 0,
  ...(orientation === 'vertical'
    ? { paddingBottom: theme.space[2] }
    : { paddingInlineEnd: theme.space[2] }),
})

/** The row's own content after the tabs. */
export const tabsEndContentStyles: SharedStyleFunction<StyleTheme, TabsContentStyleProps> = ({
  theme,
  orientation,
}) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  flexShrink: 0,
  ...(orientation === 'vertical'
    ? { paddingTop: theme.space[2] }
    : { paddingInlineStart: theme.space[2] }),
})

/** What the overflow button reads. */
export type TabsOverflowButtonStyleProps = Pick<TabsStyleProps, 'color' | 'orientation'>

/**
 * The button that opens the menu of the tabs that don't fit: at the list's end, as wide as an icon
 * beside a row and a strip across a column.
 */
export const tabsOverflowButtonStyles = [
  namesStates('hovered', 'pressed', 'focused'),
  (({ theme, color, orientation }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    ...(orientation === 'vertical' ? { minHeight: theme.space[5] } : { minWidth: theme.icon.lg }),
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    backgroundColor: 'transparent',
    cursor: 'pointer',
    ...focusRing(theme.palette[color].main, -2),
    web: {
      appearance: 'none',
      borderStyle: 'none',
      outlineStyle: 'none',
      color: theme.text.primary,
    },
  })) satisfies SharedStyleFunction<StyleTheme, TabsOverflowButtonStyleProps>,
] as const

/** What a closable tab's close button in the menu reads. */
export type TabsOverflowCloseStyleProps = Pick<TabsStyleProps, 'color'>

/** A closable tab's close button, beside its row in the menu. */
export const tabsOverflowCloseStyles = [
  namesStates('hovered', 'pressed'),
  (({ theme, color }) => {
    const wash = alpha(theme.palette[color].main, 0.12)
    return {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: theme.icon.sm,
      height: theme.icon.sm,
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      paddingRight: 0,
      borderRadius: theme.radii.sm,
      backgroundColor: 'transparent',
      cursor: 'pointer',
      ...onState('hovered', { backgroundColor: wash }),
      ...onState('pressed', { backgroundColor: wash }),
      web: { appearance: 'none', borderStyle: 'none', color: theme.text.secondary },
    }
  }) satisfies SharedStyleFunction<StyleTheme, TabsOverflowCloseStyleProps>,
] as const
