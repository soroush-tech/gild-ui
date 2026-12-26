import { transition } from '@umber-style/motion'
import { alpha, negate, type AnyLiveValue } from '@umber-style/core'
import { get, system } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { TABS_INDICATOR_LENGTH } from '../dom/tabs'
import type { TabsOrientation, TabsVariant } from '../props/Tabs'
import type { StyleTheme, Theme } from '../theme/themes'

/**
 * The engine's right-to-left helpers, which each platform passes in: `dir()`, a value for each
 * direction, and `keep()`, a value the plugin leaves as it is.
 */
export interface TabsDirection {
  dir: <T extends string | number>(values: { ltr?: T; rtl?: T }) => T
  keep: <T extends string | number>(value: T) => T
}

/** The tonal look's radius: a pill, for the container and the selected tab. */
export const TONAL_RADIUS = '999px'

/** `bg` → `theme.background`, `borderRadius` → `theme.radii`: a tab strip's or a panel's surface. */
export const tabsSurfaceSystem = system({
  bg: { property: 'backgroundColor', scale: 'background' },
  borderRadius: { property: 'borderRadius', scale: 'radii' },
})

/**
 * The divider - the line along a row of tabs' foot, a column's end side - as an inset shadow,
 * so it adds no size and runs unbroken across the pieces that each draw a stretch of it. A
 * column's end is its left side in a right-to-left page, with the plugin or without it.
 */
export const getDividerShadow = (
  theme: Pick<Theme, 'borderWidths'>,
  isVertical: boolean,
  color: string,
  { dir }: Pick<TabsDirection, 'dir'>
): string => {
  const thin = theme.borderWidths.thin
  if (!isVertical) return `inset 0 ${negate(thin)} 0 ${color}`
  return dir({ ltr: `inset ${negate(thin)} 0 0 ${color}`, rtl: `inset ${thin} 0 0 ${color}` })
}

/** The divider's color: the accent in the enclosed look, which outlines the tab in it too. */
export const getDividerColor = (
  theme: Pick<Theme, 'borderWidths'>,
  variant: TabsVariant,
  color: keyof Theme['palette']
): string =>
  variant === 'enclosed' ? get(theme, `palette.${color}.main`) : get(theme, 'border.light')

/** What a row's piece needs to know to draw its stretch of the divider. */
export interface DividerPieceProps {
  variant: TabsVariant
  color: keyof Theme['palette']
  orientation: 'horizontal' | 'vertical'
  hasDivider: boolean
}

/**
 * The stretch of the divider an enclosed row's piece draws - its content, a scroll button, an
 * end of the list. The enclosed look draws the line piece by piece, so the selected tab can
 * leave its own piece out.
 */
export const getEnclosedPieceStyle = (
  theme: Pick<Theme, 'borderWidths'>,
  { variant, color, orientation, hasDivider }: DividerPieceProps,
  direction: Pick<TabsDirection, 'dir'>
) =>
  hasDivider && variant === 'enclosed'
    ? {
        boxShadow: getDividerShadow(
          theme,
          orientation === 'vertical',
          getDividerColor(theme, variant, color),
          direction
        ),
      }
    : {}

/** The row's look, which each of its pieces reads. */
export interface TabsStyleProps {
  variant: TabsVariant
  color: keyof Theme['palette']
  size: keyof Theme['sizes']
  orientation: TabsOrientation
  fullWidth: boolean
  hasDivider: boolean
}

type Styled<Props> = Props & { theme: StyleTheme }

/** The row's pieces keep its look to themselves. */
export const tabsShouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'color',
  'size',
  'orientation',
  'fullWidth',
  'hasDivider',
  'isCentered',
])

/** The root: a flex row (or column), the tonal container, and the divider along its length. */
export const tabsRootStyles =
  (direction: TabsDirection) =>
  ({ theme, orientation, variant, color, hasDivider }: Styled<TabsStyleProps>) => {
    const isVertical = orientation === 'vertical'
    return {
      display: 'flex',
      // The tonal container: a rounded ground (the `bg` prop takes its place) the tabs fill.
      ...(variant === 'tonal' && {
        padding: theme.space[0.5],
        borderRadius: TONAL_RADIUS,
        backgroundColor: get(theme, 'background.secondary'),
      }),
      flexDirection: isVertical ? 'column' : 'row',
      alignItems: 'stretch',
      minWidth: 0,
      // The divider runs the row's whole length, under its own content too.
      ...(hasDivider &&
        variant !== 'enclosed' && {
          boxShadow: getDividerShadow(
            theme,
            isVertical,
            getDividerColor(theme, variant, color),
            direction
          ),
        }),
    }
  }

/** What the list reads beside the row's look. */
export interface TabsListProps {
  isCentered: boolean
  isScrolling: boolean
  /** The tabs that don't fit go to a menu: what's left is clipped, never scrolled. */
  isFitting: boolean
  hasVisibleScrollbar: boolean
}

/** The list keeps the row's look and its own props to itself. */
export const tabsListShouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'color',
  'size',
  'orientation',
  'fullWidth',
  'hasDivider',
  'isCentered',
  'isScrolling',
  'isFitting',
  'hasVisibleScrollbar',
])

/** The list of tabs: it scrolls, clips or lays them out, and draws an enclosed divider's ends. */
export const tabsListStyles =
  (direction: TabsDirection) => (styleProps: Styled<TabsStyleProps & TabsListProps>) => {
    const {
      theme,
      orientation,
      isCentered,
      variant,
      fullWidth,
      isScrolling,
      isFitting,
      hasVisibleScrollbar,
    } = styleProps
    const isVertical = orientation === 'vertical'
    // Enclosed tabs draw the divider under themselves; these two empty ends draw it on through the
    // rest of the list - the end one taking the room the tabs leave, both when they are centred.
    const enclosedEnds = {
      '&::before, &::after': {
        content: '""',
        flexShrink: 0,
        ...getEnclosedPieceStyle(theme, styleProps, direction),
      },
      '&::before': { flexGrow: isCentered ? 1 : 0 },
      '&::after': { flexGrow: isCentered || !fullWidth ? 1 : 0 },
    }
    return {
      position: 'relative' as const,
      display: 'flex',
      flexDirection: isVertical ? ('column' as const) : ('row' as const),
      justifyContent: isCentered ? 'center' : 'flex-start',
      gap: variant === 'boxed' || variant === 'tonal' ? theme.space[0.5] : 0,
      flex: 1,
      minWidth: 0,
      ...(variant === 'enclosed' && enclosedEnds),
      // A selected tab larger than the room alone is cut by the list rather than put away.
      ...(isFitting && { overflow: 'hidden' }),
      ...(isScrolling && {
        [isVertical ? 'overflowY' : 'overflowX']: 'auto',
        [isVertical ? 'overflowX' : 'overflowY']: 'hidden',
        ...(!hasVisibleScrollbar && {
          scrollbarWidth: 'none' as const,
          '&::-webkit-scrollbar': { display: 'none' },
        }),
      }),
    }
  }

/** Where the indicator is: the two numbers of its move, each a live value of the engine. */
export interface TabsIndicatorProps {
  /** How far its box is moved along the list, in pixels. */
  shift: AnyLiveValue
  /** How many times its own length its box is drawn. */
  scale: AnyLiveValue
}

/** The indicator keeps the row's look and its move to itself. */
export const tabsIndicatorShouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'color',
  'size',
  'orientation',
  'fullWidth',
  'hasDivider',
  'isCentered',
  'shift',
  'scale',
])

/**
 * The underline under (or beside, at the end side of a column) the selected tab. Its box is
 * `TABS_INDICATOR_LENGTH` pixels long at the list's start edge, and a transform alone moves and
 * stretches it over the selected tab, which the browser composites: no layout and no paint on a frame.
 * The numbers of the move are live values the component sets as it measures, so its class stays the
 * same wherever it goes. A row's move is told from the start edge: right to left it runs the other way,
 * with the plugin or without it. Hidden until the component shows it in its place.
 */
export const tabsIndicatorStyles =
  (direction: Pick<TabsDirection, 'dir'>) =>
  ({ theme, color, orientation, shift, scale }: Styled<TabsStyleProps & TabsIndicatorProps>) => {
    const thickness = theme.borderWidths.base
    const length = `${TABS_INDICATOR_LENGTH}px`
    const along = (sign: 1 | -1) => `translateX(calc(${shift} * ${sign}px)) scaleX(${scale})`
    return {
      position: 'absolute' as const,
      display: 'none',
      backgroundColor: get(theme, `palette.${color}.main`),
      pointerEvents: 'none' as const,
      ...transition({ property: 'transform', duration: 150, easing: 'ease' }),
      ...(orientation === 'vertical'
        ? {
            top: 0,
            insetInlineEnd: 0,
            width: thickness,
            height: length,
            transform: `translateY(calc(${shift} * 1px)) scaleY(${scale})`,
          }
        : {
            bottom: 0,
            insetInlineStart: 0,
            width: length,
            height: thickness,
            transform: direction.dir({ ltr: along(1), rtl: along(-1) }),
          }),
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    }
  }

// The row's own content keeps a space between itself and the tabs - before them, after them -
// along the row, or down a column. Padding, not margin, so the divider runs on under the space.
/** The row's own content before the tabs. */
export const tabsStartContentStyles =
  (direction: TabsDirection) =>
  ({ theme, ...styleProps }: Styled<TabsStyleProps>) => ({
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    [styleProps.orientation === 'vertical' ? 'paddingBlockEnd' : 'paddingInlineEnd']:
      theme.space[2],
    ...getEnclosedPieceStyle(theme, styleProps, direction),
  })

/** The row's own content after the tabs. */
export const tabsEndContentStyles =
  (direction: TabsDirection) =>
  ({ theme, ...styleProps }: Styled<TabsStyleProps>) => ({
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    [styleProps.orientation === 'vertical' ? 'paddingBlockStart' : 'paddingInlineStart']:
      theme.space[2],
    ...getEnclosedPieceStyle(theme, styleProps, direction),
  })

/**
 * The button that opens the menu of the tabs that don't fit: at the list's end, as wide as an
 * icon beside a row and a strip across a column, drawing its stretch of an enclosed divider.
 */
export const tabsOverflowButtonStyles =
  (direction: TabsDirection) =>
  ({ theme, ...styleProps }: Styled<TabsStyleProps>) => {
    const main = get(theme, `palette.${styleProps.color}.main`)
    return {
      ...getEnclosedPieceStyle(theme, styleProps, direction),
      appearance: 'none' as const,
      display: 'grid',
      placeItems: 'center',
      flex: '1 1 auto',
      ...(styleProps.orientation === 'vertical'
        ? { minHeight: theme.space[5] }
        : { minWidth: theme.icon.lg }),
      padding: 0,
      border: 'none',
      backgroundColor: 'transparent',
      color: get(theme, 'text.primary'),
      cursor: 'pointer',
      outline: 'none',
      '&:focus-visible': {
        outline: `${theme.borderWidths.base} solid ${main}`,
        outlineOffset: negate(theme.borderWidths.base),
      },
    }
  }

/** A closable tab's close button, beside its row in the menu. */
export const tabsOverflowCloseStyles = ({
  theme,
  color,
}: Styled<Pick<TabsStyleProps, 'color'>>) => {
  const main = get(theme, `palette.${color}.main`)
  return {
    appearance: 'none' as const,
    display: 'grid',
    placeItems: 'center',
    width: theme.icon.sm,
    height: theme.icon.sm,
    padding: 0,
    border: 'none',
    borderRadius: theme.radii.sm,
    backgroundColor: 'transparent',
    color: get(theme, 'text.secondary'),
    cursor: 'pointer',
    '&:hover': { backgroundColor: alpha(main, 0.12) },
  }
}
