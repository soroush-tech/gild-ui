import { transition } from '@umber-style/motion'
import { alpha, negate } from '@umber-style/core'
import { get } from '@soroush.tech/styled-system'
import { createShouldForwardProp } from './shouldForwardProp'
import { TONAL_RADIUS, getDividerShadow, type TabsDirection } from './Tabs'
import type { TabIconPosition } from '../props/Tab'
import type { TabsVariant } from '../props/Tabs'
import type { StyleTheme, Theme } from '../theme/themes'

/** What a tab's styles read: its props and its row's, as resolved. */
export interface TabStyleProps {
  variant: TabsVariant
  color: keyof Theme['palette']
  textColor?: keyof Theme['text']
  sizeToken: keyof Theme['sizes']
  isSelected: boolean
  isDisabled: boolean
  /** Where the tab's icon sits - none when it has no icon. */
  iconPlacement?: TabIconPosition
  isWrapped: boolean
  fullWidth: boolean
  isVertical: boolean
  hasDivider: boolean
  /** The selected tab's ground, a `theme.background` key. */
  selectedBg?: keyof Theme['background']
  /** The tab's own ground while unselected. */
  bg?: keyof Theme['background']
  borderRadius?: keyof Theme['radii']
  /** The row's line color - the selected tab's - which an unselected tab's stretch of it takes. */
  lineColor: keyof Theme['palette']
  /** The row's tallest top and bottom padding, in place of the tab's own across a row. */
  rowPaddingTop: Theme['sizes'][keyof Theme['sizes']]['paddingTop']
  rowPaddingBottom: Theme['sizes'][keyof Theme['sizes']]['paddingBottom']
}

type Styled<Props> = Props & { theme: StyleTheme }

/** A tab's parts keep its look to themselves. */
export const tabShouldForwardProp = createShouldForwardProp([
  'variant',
  'color',
  'textColor',
  'sizeToken',
  'isSelected',
  'isDisabled',
  'iconPlacement',
  'isWrapped',
  'fullWidth',
  'isVertical',
  'hasDivider',
  'selectedBg',
  'bg',
  'borderRadius',
  'lineColor',
  'rowPaddingTop',
  'rowPaddingBottom',
  'isAnnounced',
])

// The enclosed look: the selected tab outlined, its corners away from the divider rounded - open
// on the divider's side, so it reads as part of what lies below. Every other tab draws its own
// stretch of the line; the selected one leaves its stretch out, so the opening needs no
// background to paint over it. Drawn as inset shadows, not borders: they span the tab's full
// width and follow its rounded corners, so the line runs unbroken from tab to tab and meets the
// outline without a notch - a border would hold them inside it. A padding as wide as the other
// looks' border takes its room, so switching looks moves nothing. Without a divider there is no
// line and no outline: the selected tab stands out by its ground alone (`selectedBg`), the same
// as its panel's.
const getEnclosedEdgeStyle = (
  theme: StyleTheme,
  {
    main,
    lineMain,
    isSelected,
    isVertical,
    hasDivider,
    radius,
    direction,
  }: {
    main: string
    lineMain: string
    isSelected: boolean
    isVertical: boolean
    hasDivider: boolean
    radius: string
    direction: TabsDirection
  }
) => {
  const thin = theme.borderWidths.thin
  // The inset shadow on each side but the divider's: top, right, foot, left.
  const top = `inset 0 ${thin} 0 ${main}`
  const right = `inset ${negate(thin)} 0 0 ${main}`
  const foot = `inset 0 ${negate(thin)} 0 ${main}`
  const left = `inset ${thin} 0 0 ${main}`
  // A column's divider is on its end side - the left, right to left - so the outline leaves the
  // end side open, with the plugin or without it.
  // A row's outline has both sides, the same in either direction: kept as it is, so the plugin
  // doesn't flip it.
  const outline = isVertical
    ? direction.dir({ ltr: [top, foot, left].join(', '), rtl: [top, foot, right].join(', ') })
    : direction.keep([top, right, left].join(', '))
  let edges = 'none'
  if (hasDivider)
    edges = isSelected ? outline : getDividerShadow(theme, isVertical, lineMain, direction)
  return {
    border: 'none',
    padding: thin,
    boxShadow: edges,
    borderRadius: 0,
    ...(isVertical
      ? { borderStartStartRadius: radius, borderEndStartRadius: radius }
      : { borderTopLeftRadius: radius, borderTopRightRadius: radius }),
  }
}

/** What a tab's ground depends on. */
export interface TabLookProps {
  variant: TabsVariant
  isSelected: boolean
  main: string
}

/**
 * The tab's ground: while selected the Tabs' selectedBg, otherwise its own bg; the tonal look
 * tints the selected tab with its color unless a ground is given. `translucent` makes the tint: the
 * engine's `alpha`, or a platform's own.
 */
export const tabGround = <Tint = ReturnType<typeof alpha>>(
  theme: Pick<StyleTheme, 'background'>,
  { variant, isSelected, main }: TabLookProps,
  selectedBg: TabStyleProps['selectedBg'],
  bg: TabStyleProps['bg'],
  translucent: (color: string, opacity: number) => Tint = alpha as never
): string | Tint => {
  const groundKey = isSelected && selectedBg ? selectedBg : bg
  if (groundKey) return get(theme, `background.${groundKey}`)
  return variant === 'tonal' && isSelected ? translucent(main, 0.16) : 'transparent'
}

/** The tab's corners: its own, else a pill when tonal, else a little when boxed or enclosed. */
export const tabRadius = (
  theme: Pick<StyleTheme, 'radii'>,
  variant: TabsVariant,
  borderRadius: TabStyleProps['borderRadius'],
  pill: string | number = TONAL_RADIUS
): string | number => {
  if (borderRadius) return theme.radii[borderRadius]
  if (variant === 'tonal') return pill
  return variant === 'boxed' || variant === 'enclosed' ? theme.radii.sm : 0
}

/** The label's color: the accent while selected (the text's own in the boxed look), muted when disabled. */
export const tabLabelColor = (
  theme: Pick<StyleTheme, 'palette' | 'text'>,
  {
    variant,
    color,
    textColor,
    isSelected,
    isDisabled,
  }: Pick<TabStyleProps, 'variant' | 'color' | 'textColor' | 'isSelected' | 'isDisabled'>
): string => {
  const main = get(theme, `palette.${color}.main`)
  const idleColor = get(theme, `text.${textColor ?? 'primary'}`)
  const selectedColor = variant === 'boxed' ? idleColor : main
  if (isDisabled) return get(theme, 'text.disabled')
  return isSelected ? selectedColor : idleColor
}

/**
 * The tab's box: the tab itself and its own controls beside it - a secondary action and the close
 * button - inside one outline. Every tab keeps its border, transparent until selected, so selecting
 * one moves nothing.
 */
export const tabRootStyles =
  (direction: TabsDirection) =>
  ({
    theme,
    variant,
    color,
    isSelected,
    isDisabled,
    fullWidth,
    isVertical,
    hasDivider,
    selectedBg,
    bg,
    borderRadius,
    lineColor,
  }: Styled<TabStyleProps>) => {
    const main = get(theme, `palette.${color}.main`)
    const isBoxed = variant === 'boxed'
    const outlineColor = isBoxed && isSelected ? alpha(main, 0.35) : 'transparent'
    const raised = get(theme, 'background.paper')
    const ground = tabGround(theme, { variant, isSelected, main }, selectedBg, bg)
    const radius = tabRadius(theme, variant, borderRadius)
    return {
      position: 'relative' as const,
      display: 'flex',
      alignItems: 'stretch',
      flexGrow: fullWidth ? 1 : 0,
      flexShrink: fullWidth ? 1 : 0,
      flexBasis: fullWidth ? 0 : 'auto',
      minWidth: 0,
      backgroundColor: ground,
      border: `${theme.borderWidths.thin} solid ${outlineColor}`,
      borderRadius: radius,
      ...(variant === 'enclosed' &&
        getEnclosedEdgeStyle(theme, {
          main,
          lineMain: get(theme, `palette.${lineColor}.main`),
          isSelected,
          isVertical,
          hasDivider,
          radius: String(radius),
          direction,
        })),
      ...transition({ property: 'background-color', duration: 120, easing: 'ease' }),
      ...(isDisabled
        ? {}
        : { '&:hover': { backgroundColor: isBoxed ? raised : alpha(main, 0.08) } }),
      // The close button shows on the selected tab and under the pointer, keeping its room.
      '&:hover [data-tab-close]': { visibility: 'visible' as const, opacity: 1 },
    }
  }

/** The tab itself: its icon and label, in the row's padding. */
export const tabLabelStyles = ({
  theme,
  variant,
  color,
  textColor,
  sizeToken,
  isSelected,
  isDisabled,
  iconPlacement,
  isWrapped,
  isVertical,
  rowPaddingTop,
  rowPaddingBottom,
}: Styled<TabStyleProps>) => {
  const { paddingTop, paddingBottom, paddingLeft, paddingRight, fontSize } = theme.sizes[sizeToken]
  const main = get(theme, `palette.${color}.main`)
  const labelColor = tabLabelColor(theme, { variant, color, textColor, isSelected, isDisabled })
  const isBeside = iconPlacement === 'start' || iconPlacement === 'end'
  return {
    appearance: 'none' as const,
    // A grid, so the icon and label move as one block: a neighbour's icon above its label
    // makes the row taller, and every label still sits on the row's last line - at the
    // foot of the tab, or at its head when the icon is below the label. An icon beside the
    // label stays centred on it.
    display: 'grid',
    gridAutoFlow: isBeside ? ('column' as const) : ('row' as const),
    alignContent: iconPlacement === 'bottom' ? 'start' : 'end',
    alignItems: 'center',
    justifyContent: 'center',
    justifyItems: 'center',
    gap: theme.space[1],
    flex: 1,
    minWidth: 0,
    margin: 0,
    // Across a row, the row's: its labels share a line whatever each tab's size.
    paddingTop: theme.space[isVertical ? paddingTop : rowPaddingTop],
    paddingBottom: theme.space[isVertical ? paddingBottom : rowPaddingBottom],
    paddingLeft: theme.space[paddingLeft],
    paddingRight: theme.space[paddingRight],
    fontFamily: theme.fonts.body,
    fontSize: theme.fontSizes[fontSize],
    lineHeight: theme.lineHeights.base,
    whiteSpace: isWrapped ? ('normal' as const) : ('nowrap' as const),
    textAlign: 'center' as const,
    textDecoration: 'none',
    color: labelColor,
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: 'inherit',
    cursor: isDisabled ? 'default' : 'pointer',
    outline: 'none',
    '&:focus-visible': {
      outline: `${theme.borderWidths.base} solid ${main}`,
      outlineOffset: negate(theme.borderWidths.base),
    },
  }
}

/** A control of the tab's own after its label. */
export const tabSecondaryActionStyles = {
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
} as const

/** What the close button reads. */
export interface TabCloseStyleProps {
  color: keyof Theme['palette']
  isSelected: boolean
  /** A named button, found by a screen reader: unseen rather than hidden. */
  isAnnounced: boolean
}

/** A closable tab's close button: shown on the selected tab, and under the pointer. */
export const tabCloseStyles = ({
  theme,
  color,
  isSelected,
  isAnnounced,
}: Styled<TabCloseStyleProps>) => {
  const main = get(theme, `palette.${color}.main`)
  return {
    appearance: 'none' as const,
    display: 'grid',
    placeItems: 'center',
    alignSelf: 'center',
    flexShrink: 0,
    width: theme.icon.sm,
    height: theme.icon.sm,
    padding: 0,
    marginInlineEnd: theme.space[0.5],
    border: 'none',
    borderRadius: theme.radii.sm,
    backgroundColor: 'transparent',
    color: 'inherit',
    cursor: 'pointer',
    // Announced, it stays in the tree - found by a screen reader by name - and is only unseen.
    ...(isAnnounced
      ? { opacity: isSelected ? 1 : 0, '&:focus-visible': { opacity: 1 } }
      : { visibility: isSelected ? ('visible' as const) : ('hidden' as const) }),
    '&:hover': { backgroundColor: alpha(main, 0.12) },
  }
}

/** The tab's icon. */
export const tabIconStyles = {
  display: 'inline-flex',
  flexShrink: 0,
} as const
