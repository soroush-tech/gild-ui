import type { PressableColor } from '@gild-ui/shared/props/Pressable'
import type {
  SidebarAnchor,
  SidebarItemVariant,
  SidebarLayout,
} from '@gild-ui/shared/props/Sidebar'
import type { SidebarItemSize } from '@gild-ui/shared/props/SidebarItem'
import {
  sidebarRailMove,
  sidebarRailWidth,
  type SidebarRailStyleProps,
  type SidebarRootStyleProps,
} from '@gild-ui/shared/styles/Sidebar'
import { sidebarItemJustify } from '@gild-ui/shared/styles/SidebarItem'
import { alpha, transition, type SharedStyleFunction, type StyleTheme } from '../engine/styleEngine'
import { splitLengths } from '../style/lengths'
import { namesStates, onState } from '../style/states'

/**
 * The landmark and its surface: no width of its own, so it is as wide as the rail, or the rail and the
 * panel, and its `bg` and the other Flex props cover both. On the web it is a grid of two columns, the
 * rail's and the panel's, on the side `anchor` puts them: the rail's column swaps between the two
 * widths and the browser moves the track (none for a user who asked for less motion), so what is laid
 * out beside the sidebar follows it with no layout animation of a width. A phone lays the two out in a
 * row (`flexDirection`, which the web's grid does not read).
 */
export const sidebarRootStyles: SharedStyleFunction<StyleTheme, SidebarRootStyleProps> = ({
  isOpen,
  railLayout,
  expandedWidth,
  collapsedWidth,
  stackedWidth,
  anchor,
}) => {
  const isStacked = railLayout === 'stacked'
  const rail = sidebarRailWidth({ isOpen, railLayout, expandedWidth, collapsedWidth, stackedWidth })
  return {
    minHeight: 0,
    web: {
      display: 'grid',
      ...(anchor === 'right'
        ? { gridTemplateAreas: '"panel rail"', gridTemplateColumns: `auto ${rail}` }
        : { gridTemplateAreas: '"rail panel"', gridTemplateColumns: `${rail} auto` }),
      ...(!isStacked && {
        ...transition({ property: 'grid-template-columns', ...sidebarRailMove }),
        '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
      }),
    },
  }
}

/**
 * The rail: on a phone its width is one of the two given, swapped at once as it opens and closes (the
 * platform animates the change of its frame, with the layout transition the component gives it), and
 * the labels it has no room for are clipped. On the web it is the root's rail column, as wide as the
 * column at every moment of its move, and clips its labels while it moves. A stacked rail has one width,
 * and its items in its middle.
 */
export const sidebarRailStyles: SharedStyleFunction<StyleTheme, SidebarRailStyleProps> = ({
  isOpen,
  railLayout,
  expandedWidth,
  collapsedWidth,
  stackedWidth,
}) => {
  if (railLayout === 'stacked') {
    const { shared } = splitLengths({ width: stackedWidth })
    return { alignItems: 'center', web: { gridArea: 'rail' }, native: shared }
  }
  const { shared } = splitLengths({ width: isOpen ? expandedWidth : collapsedWidth })
  return {
    web: { gridArea: 'rail', overflowX: 'hidden' },
    native: { ...shared, overflow: 'hidden' },
  }
}

/** What the panel's styles read: whether no item shows its content in it. */
export interface SidebarPanelStyleProps {
  isEmpty: boolean
}

/**
 * The panel: a column beside the rail (the root's panel column on the web), which takes no room while no
 * item shows its content in it.
 */
export const sidebarPanelStyles: SharedStyleFunction<StyleTheme, SidebarPanelStyleProps> = ({
  isEmpty,
}) => ({
  flexDirection: 'column',
  minHeight: 0,
  ...(isEmpty && { display: 'none' }),
  web: { gridArea: 'panel', overflow: 'auto' },
  native: { overflow: 'hidden' },
})

/** What the styles of an item read: the values the item resolved, and its rail's. */
export interface SidebarItemStyleProps {
  anchor: SidebarAnchor
  layout: SidebarLayout
  isSelected?: boolean
  /** Named apart from the press's props: the pressable draws the press, this picks the look at rest. */
  itemVariant: SidebarItemVariant
  size: SidebarItemSize
  color: PressableColor
  disabled?: boolean
}

type ItemStyle = SharedStyleFunction<StyleTheme, SidebarItemStyleProps>

/**
 * The theme's density, so a rail lines up with the app's other controls, with none of a button's type.
 * Stacked, the item only needs room to breathe. The web sets the type of the row, which its label
 * inherits, on one line that does not wrap while the rail moves its width (the rail clips it instead).
 */
const sidebarItemDensity: ItemStyle = ({ theme, size, layout }) => {
  if (layout === 'stacked')
    return {
      paddingTop: theme.space[0.5],
      paddingBottom: theme.space[0.5],
      paddingLeft: 0,
      paddingRight: 0,
      web: { fontSize: theme.fontSizes[0], lineHeight: 1.2, whiteSpace: 'nowrap' },
    }
  const s = theme.sizes[size]
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    web: { fontSize: theme.fontSizes[s.fontSize], lineHeight: 1, whiteSpace: 'nowrap' },
  }
}

/** The content along the row: pinned to the anchored edge, so the icon holds still while the rail moves, or in the middle, stacked. */
const sidebarItemLayout: ItemStyle = (props) => ({
  width: '100%',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: sidebarItemJustify(props),
})

/**
 * The look at rest, over the pressable's press: a transparent border that keeps every item one size,
 * the selected fill (the pill's, stacked; none for `plain`, which shows its selection in its colour),
 * and a wash while the pointer is over it, stronger while a selected item is pressed. The web's text
 * takes the colour of the row; a phone's is given it (`ColorScope`). Faded while disabled.
 */
const sidebarItemState: ItemStyle = ({
  theme,
  color,
  isSelected,
  itemVariant,
  layout,
  disabled,
}) => {
  const { main } = theme.palette[color]
  const isStacked = layout === 'stacked'
  const isOutlined = itemVariant === 'outlined' && !isStacked
  const isFilled = isSelected === true && !isStacked && itemVariant !== 'plain'
  const isWashed = !disabled && itemVariant !== 'plain'
  const outline = isSelected ? main : theme.border.light
  return {
    borderWidth: theme.borderWidths.thin,
    borderStyle: 'solid',
    borderColor: isOutlined ? outline : 'transparent',
    borderRadius: theme.radii.sq,
    ...(disabled && { opacity: 0.5 }),
    ...(isFilled && { backgroundColor: alpha(main, 0.16) }),
    ...(isWashed &&
      !isStacked &&
      onState('hovered', { backgroundColor: alpha(main, isSelected ? 0.24 : 0.08) })),
    // The press tint of the pressable is for a surface with no fill: a filled one needs a stronger one.
    ...(isWashed && isFilled && onState('pressed', { backgroundColor: alpha(main, 0.24) })),
    web: {
      color: isSelected ? main : theme.text.primary,
      ...(isStacked && { fontWeight: isSelected ? 600 : 400 }),
      // A stacked item's wash is on its pill: a look of a child, which the web alone draws.
      ...(isWashed &&
        isStacked && {
          '&:hover [data-sidebar-pill]': {
            backgroundColor: alpha(main, isSelected ? 0.32 : 0.08),
          },
        }),
    },
  }
}

/** The styles of an item, in the order they are written, after the pressable's. */
export const sidebarItemStyles = [
  namesStates('hovered'),
  sidebarItemDensity,
  sidebarItemLayout,
  sidebarItemState,
] as const

/** What the row of an item's icon and label reads. */
export type SidebarItemRowStyleProps = Pick<SidebarItemStyleProps, 'anchor' | 'layout'>

/** The icon and the label: the label away from the anchored edge, or under the icon, stacked. */
export const sidebarItemRowStyles: SharedStyleFunction<StyleTheme, SidebarItemRowStyleProps> = ({
  theme,
  anchor,
  layout,
}) =>
  layout === 'stacked'
    ? {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: theme.space[0.5],
        flexShrink: 0,
      }
    : {
        display: 'flex',
        flexDirection: anchor === 'right' ? 'row-reverse' : 'row',
        alignItems: 'center',
        gap: theme.space[2],
        // Pinned to its width: while the rail moves, the rail clips it rather than squeezing the icon.
        flexShrink: 0,
      }

/** What a stacked item's pill reads. */
export type SidebarItemPillStyleProps = Pick<
  SidebarItemStyleProps,
  'isSelected' | 'itemVariant' | 'color'
>

/** A stacked item's icon sits on a pill, which holds the selected fill (none for `plain`). */
export const sidebarItemPillStyles: SharedStyleFunction<StyleTheme, SidebarItemPillStyleProps> = ({
  theme,
  color,
  isSelected,
  itemVariant,
}) => ({
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor:
    isSelected === true && itemVariant !== 'plain'
      ? alpha(theme.palette[color].main, 0.24)
      : 'transparent',
  web: {
    display: 'inline-flex',
    width: '3.5rem',
    height: '2rem',
    borderRadius: '1rem',
    ...transition({ property: 'background-color', duration: 150 }),
  },
  native: { width: 56, height: 32, borderRadius: 16 },
})

/** What an item's label reads. */
export type SidebarItemLabelStyleProps = Pick<
  SidebarItemStyleProps,
  'size' | 'layout' | 'isSelected'
>

/**
 * The label: on the web it takes the type of its row; a phone's text inherits none, so it is given the
 * row's size, and its weight stacked.
 */
export const sidebarItemLabelStyles: SharedStyleFunction<
  StyleTheme,
  SidebarItemLabelStyleProps
> = ({ theme, size, layout, isSelected }) => {
  const isStacked = layout === 'stacked'
  return {
    native: {
      fontSize: theme.fontSizes[isStacked ? 0 : theme.sizes[size].fontSize],
      fontWeight: isStacked && isSelected === true ? '600' : '400',
    },
  }
}
