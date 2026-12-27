import type { TabIconPosition } from '@gild-ui/shared/props/Tab'
import type { TabsVariant } from '@gild-ui/shared/props/Tabs'
import { TOUCH_TARGET } from '@gild-ui/shared/hybrid/touch'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  alpha,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '#src/engine/styleEngine'
import { focusRing, namesStates, onState } from '#src/style/states'
import { TONAL_RADIUS } from '../Tabs/Tabs.styles'

type Palette = keyof Theme['palette']

/** What a tab's styles read: its props and its row's, as resolved. */
export interface TabStyleProps {
  variant: TabsVariant
  color: Palette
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
  /** The row's tallest top and bottom padding, in place of the tab's own across a row. */
  rowPaddingTop: Theme['sizes'][keyof Theme['sizes']]['paddingTop']
  rowPaddingBottom: Theme['sizes'][keyof Theme['sizes']]['paddingBottom']
}

type TabStyle = SharedStyleFunction<StyleTheme, TabStyleProps>

/** The tab's corners: its own, else a pill when tonal, else a little when boxed or enclosed. */
export const tabRadius = (
  theme: StyleTheme,
  { variant, borderRadius }: Pick<TabStyleProps, 'variant' | 'borderRadius'>
): number => {
  if (borderRadius) return theme.radii[borderRadius]
  if (variant === 'tonal') return TONAL_RADIUS
  return variant === 'boxed' || variant === 'enclosed' ? theme.radii.sm : 0
}

/** The label's colour: the accent while selected (the text's own in the boxed look), muted when off. */
export const tabLabelColor = (
  theme: Pick<StyleTheme, 'text' | 'palette'>,
  {
    variant,
    color,
    textColor = 'primary',
    isSelected,
    isDisabled,
  }: Pick<TabStyleProps, 'variant' | 'color' | 'textColor' | 'isSelected' | 'isDisabled'>
): string => {
  const idle = theme.text[textColor]
  if (isDisabled) return theme.text.disabled
  if (!isSelected) return idle
  return variant === 'boxed' ? idle : theme.palette[color].main
}

/** The tab's ground: selected, its `selectedBg`, else its own `bg`; tonal and selected with neither, a tint. */
const groundOf = (
  theme: StyleTheme,
  { variant, color, isSelected, selectedBg, bg }: TabStyleProps
): string => {
  const groundKey = isSelected && selectedBg ? selectedBg : bg
  if (groundKey) return theme.background[groundKey] as string
  return variant === 'tonal' && isSelected ? alpha(theme.palette[color].main, 0.16) : 'transparent'
}

/**
 * The colour of the tab's border: a boxed tab's outline, an enclosed tab's in the accent while
 * selected (a row with a divider), and none otherwise: every tab keeps its border, so selecting one
 * moves nothing.
 */
const outlineOf = (theme: StyleTheme, props: TabStyleProps): string => {
  const { variant, color, isSelected, hasDivider } = props
  const main = theme.palette[color].main
  if (isSelected && variant === 'boxed') return alpha(main, 0.35)
  if (isSelected && variant === 'enclosed' && hasDivider) return main
  return 'transparent'
}

/**
 * The corners: all four, but in the enclosed look only those away from the divider, so a selected tab
 * opens onto the line it sits on.
 */
const cornersOf = (radius: number, { variant, isVertical }: TabStyleProps): SharedStyleObject => {
  if (variant !== 'enclosed') return { borderRadius: radius }
  if (!isVertical)
    return {
      borderTopLeftRadius: radius,
      borderTopRightRadius: radius,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
    }
  return {
    borderRadius: 0,
    web: { borderStartStartRadius: radius, borderEndStartRadius: radius },
    native: { borderTopStartRadius: radius, borderBottomStartRadius: radius },
  }
}

/**
 * The divider's side of a selected enclosed tab is left open: its outline runs round the other three,
 * and the row's divider runs under it.
 */
const openSideOf = ({ variant, isVertical }: TabStyleProps): SharedStyleObject => {
  if (variant !== 'enclosed') return {}
  if (!isVertical) return { borderBottomColor: 'transparent' }
  return {
    web: { borderInlineEndColor: 'transparent' },
    native: { borderEndColor: 'transparent' },
  }
}

/**
 * The tab's box: the tab itself and its own controls beside it - a secondary action and the close
 * button - inside one border, with its ground and its corners. It is washed under the pointer; on the
 * web its close button shows there too.
 */
const tabRootLook: TabStyle = (props) => {
  const { theme, variant, color, isDisabled, fullWidth } = props
  const outline = outlineOf(theme, props)
  const thin = theme.borderWidths.thin
  const wash = variant === 'boxed' ? theme.background.paper : alpha(theme.palette[color].main, 0.08)
  const corners = cornersOf(tabRadius(theme, props), props)
  const open = openSideOf(props)
  return {
    position: 'relative',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'stretch',
    flexGrow: fullWidth ? 1 : 0,
    flexShrink: fullWidth ? 1 : 0,
    flexBasis: fullWidth ? '0%' : 'auto',
    minWidth: 0,
    backgroundColor: groundOf(theme, props),
    borderStyle: 'solid',
    borderTopWidth: thin,
    borderBottomWidth: thin,
    borderLeftWidth: thin,
    borderRightWidth: thin,
    borderTopColor: outline,
    borderBottomColor: outline,
    borderLeftColor: outline,
    borderRightColor: outline,
    ...corners,
    ...(outline !== 'transparent' && open),
    ...(!isDisabled && onState('hovered', { backgroundColor: wash })),
    web: {
      ...corners.web,
      ...(outline !== 'transparent' && open.web),
      // The menu and close buttons show on the selected tab and under the pointer, keeping their room.
      '&:hover [data-tab-close]': { visibility: 'visible' },
      '&:hover [data-tab-menu]': { visibility: 'visible' },
    },
    native: { ...corners.native, ...(outline !== 'transparent' && open.native) },
  }
}

/**
 * The fade of a tab's ground, in an object style: named there, a phone's binding draws the box as an
 * animated view from its first render, so selecting a tab does not mount it again.
 */
const tabRootMotion: SharedStyleObject = transition({
  property: 'background-color',
  duration: 120,
  easing: 'ease',
})

/** The styles of a tab's box, in the order they are written. */
export const tabRootStyles = [namesStates('hovered'), tabRootMotion, tabRootLook] as const

/**
 * The tab itself: its icon and label in the row's padding, one block, which sits at the tab's foot (at
 * its head with the icon below), and the type its texts take on the web. Tinted while a finger holds
 * it; the keyboard's focus ring inside its edge.
 */
const tabLabelLook: TabStyle = (props) => {
  const { theme, color, sizeToken, isDisabled, iconPlacement, isWrapped, isVertical } = props
  const { paddingTop, paddingBottom, paddingLeft, paddingRight, fontSize } = theme.sizes[sizeToken]
  const main = theme.palette[color].main
  const isBeside = iconPlacement === 'start' || iconPlacement === 'end'
  return {
    display: 'flex',
    flexDirection: isBeside ? 'row' : 'column',
    alignItems: 'center',
    justifyContent: iconPlacement === 'bottom' ? 'flex-start' : 'flex-end',
    gap: theme.space[1],
    flexGrow: 1,
    minWidth: 0,
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 0,
    // Across a row, the row's: its labels share a line whatever each tab's size.
    paddingTop: theme.space[isVertical ? paddingTop : props.rowPaddingTop],
    paddingBottom: theme.space[isVertical ? paddingBottom : props.rowPaddingBottom],
    paddingLeft: theme.space[paddingLeft],
    paddingRight: theme.space[paddingRight],
    backgroundColor: 'transparent',
    borderRadius: tabRadius(theme, props),
    ...focusRing(main, -2),
    ...(!isDisabled && onState('pressed', { backgroundColor: alpha(main, 0.08) })),
    web: {
      appearance: 'none',
      borderStyle: 'none',
      outlineStyle: 'none',
      fontFamily: theme.fonts.body,
      fontSize: theme.fontSizes[fontSize],
      lineHeight: theme.lineHeights.base,
      whiteSpace: isWrapped ? 'normal' : 'nowrap',
      textAlign: 'center',
      textDecorationLine: 'none',
      color: tabLabelColor(theme, props),
      cursor: isDisabled ? 'default' : 'pointer',
    },
  }
}

/** The styles of a tab's label, in the order they are written. */
export const tabLabelStyles = [namesStates('pressed', 'focused'), tabLabelLook] as const

/** A label that is text: centred, in its lines. */
export const tabTextStyles: SharedStyleObject = { textAlign: 'center' }

/** The tab's icon. */
export const tabIconStyles: SharedStyleObject = {
  display: 'flex',
  flexDirection: 'row',
  flexShrink: 0,
}

/** What the close button reads - and the button that opens the tab's menu: the pointer's on the web. */
export interface TabCloseStyleProps {
  color: Palette
  isSelected: boolean
}

/**
 * A closable tab's close button: shown on the selected tab, and on the web under the pointer; its room
 * kept on the others. On a phone it is a fingertip wide - a box round its icon that draws nothing until
 * pressed, so the menu button beside it never takes its presses - and its `hitSlop` makes it one tall.
 */
const tabCloseLook: SharedStyleFunction<StyleTheme, TabCloseStyleProps> = ({
  theme,
  color,
  isSelected,
}) => {
  const wash = alpha(theme.palette[color].main, 0.12)
  const seen = isSelected ? 1 : 0
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    flexShrink: 0,
    width: theme.icon.sm,
    height: theme.icon.sm,
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    marginInlineEnd: theme.space[0.5],
    borderRadius: theme.radii.sm,
    backgroundColor: 'transparent',
    cursor: 'pointer',
    ...onState('hovered', { backgroundColor: wash }),
    ...onState('pressed', { backgroundColor: wash }),
    web: {
      appearance: 'none',
      borderStyle: 'none',
      color: 'inherit',
      visibility: isSelected ? 'visible' : 'hidden',
    },
    native: { width: TOUCH_TARGET, opacity: seen },
  }
}

/** The styles of a tab's close button, in the order they are written. */
export const tabCloseStyles = [namesStates('hovered', 'pressed'), tabCloseLook] as const
