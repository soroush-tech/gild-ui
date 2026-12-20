import type { MenuItemRootStyleProps } from '@gild-ui/shared/styles/MenuItem'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  alpha,
  at,
  state,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { focusRing, namesStates, onState } from '../style/states'

/** What the row's styles read: its props, as resolved, and whether its submenu is open. */
export interface MenuItemStyleProps extends MenuItemRootStyleProps {
  isSubmenuOpen: boolean
}

type RowStyle = SharedStyleFunction<StyleTheme, MenuItemStyleProps>
type ThemeStyle = SharedStyleFunction<StyleTheme, object>

/** What a row's colour reads. */
type ToneProps = Pick<
  MenuItemStyleProps,
  'color' | 'textColor' | 'selected' | 'disabled' | 'isMenu'
>

/**
 * The colour of a row's text and icons: the disabled text colour; else a selected option's accent; else
 * its `textColor`, or its accent. The web sets it on the row, a phone's texts and icons take it from
 * the row's scope.
 */
export const menuItemTone = (
  theme: Pick<Theme, 'palette' | 'text'>,
  { color, textColor, selected, disabled, isMenu }: ToneProps
) => {
  if (disabled) return theme.text.disabled
  const main = theme.palette[color].main
  if (!isMenu && selected) return main
  return textColor ? theme.text[textColor] : main
}

/** A row: its label and its parts in a line, never wrapped; its type the body's on the web. */
const menuItemBase: ThemeStyle = ({ theme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.space[1],
  cursor: 'pointer',
  userSelect: 'none',
  web: {
    display: 'flex',
    boxSizing: 'border-box',
    fontFamily: theme.fonts.body,
    lineHeight: theme.lineHeights.base,
    listStyle: 'none',
    whiteSpace: 'nowrap',
    ...transition({ property: 'background-color', duration: 120, easing: 'ease' }),
    outlineStyle: 'none',
  },
})

/** Its padding and the size of its text, from its size token - less above and below when dense. */
const menuItemSize: RowStyle = ({ theme, sizeToken, dense, disableGutters }) => {
  const s = theme.sizes[sizeToken]
  return {
    paddingTop: dense ? theme.space[0.5] : theme.space[s.paddingTop],
    paddingBottom: dense ? theme.space[0.5] : theme.space[s.paddingBottom],
    // A size's left and right are the row's start and end, turned round right to left.
    paddingInlineStart: disableGutters ? 0 : theme.space[s.paddingLeft],
    paddingInlineEnd: disableGutters ? 0 : theme.space[s.paddingRight],
    web: { fontSize: theme.fontSizes[s.fontSize] },
  }
}

/** A line under the row, with `divider`. */
const menuItemDivider: RowStyle = ({ theme, divider }) =>
  divider
    ? {
        borderBottomWidth: theme.borderWidths.thin,
        borderBottomColor: theme.border.light,
        web: { borderBottomStyle: 'solid' },
      }
    : null

/**
 * A menu row is filled while it has the focus on the web - the pointer moves the focus as it goes, so
 * the row under the pointer and the row the keys move are one - and while a finger holds it or a
 * pointer rests on it on a phone; and while its submenu is open. A checked row shows its tick, not a
 * fill. A disabled row keeps the pointer, so its `note` shows.
 */
const menuRowLook = (theme: StyleTheme, props: MenuItemStyleProps): SharedStyleObject => {
  if (props.disabled) return { web: { color: theme.text.disabled, cursor: 'default' } }
  const fill = { backgroundColor: alpha(theme.palette[props.color].main, 0.12) }
  return {
    ...(props.isSubmenuOpen && fill),
    web: { color: menuItemTone(theme, props), '&:focus': fill },
    native: { ...at(state('pressed'), fill), ...at(state('hovered'), fill) },
  }
}

/**
 * An option of a `Select`: shaded while selected or highlighted, and while the pointer rests on it (or
 * a finger holds it); a disabled one takes no pointer at all.
 */
const optionLook = (theme: StyleTheme, props: MenuItemStyleProps): SharedStyleObject => {
  if (props.disabled)
    return {
      pointerEvents: 'none',
      web: { color: theme.text.disabled, cursor: 'not-allowed' },
    }
  const { main } = theme.palette[props.color]
  const hover = alpha(main, props.selected ? 0.24 : 0.12)
  const selected = alpha(main, props.highlighted ? 0.24 : 0.16)
  const idle = props.highlighted ? alpha(main, 0.12) : 'transparent'
  return {
    backgroundColor: props.selected ? selected : idle,
    ...onState('hovered', { backgroundColor: hover }),
    web: { color: menuItemTone(theme, props) },
    native: at(state('pressed'), { backgroundColor: hover }),
  }
}

/** How it answers: a menu row by its focus, an option by its selection and highlight. */
const menuItemInteraction: RowStyle = ({ theme, ...props }) =>
  props.isMenu ? menuRowLook(theme, props) : optionLook(theme, props)

/** The keyboard's ring of an enabled menu row, inside its edge, so the scrolling surface never clips it. */
const menuItemFocus: RowStyle = ({ theme, color, disabled, isMenu }) =>
  isMenu && !disabled ? focusRing(theme.palette[color].main, -2) : null

/** The styles of a row, in the order they are written. */
export const menuItemStyles = [
  namesStates('pressed', 'hovered', 'focused'),
  menuItemBase,
  menuItemSize,
  menuItemDivider,
  menuItemInteraction,
  menuItemFocus,
] as const

/** A fixed-width slot keeps labels aligned whether or not the checkmark is shown. */
export const menuItemCheckStyles: SharedStyleObject = {
  flexShrink: 0,
  web: { display: 'inline-flex', width: '1.125rem' },
  native: { width: 18 },
}

/** The menu row's leading column - kept on every row, empty or not, so labels line up. */
export const menuItemStartIconStyles: ThemeStyle = ({ theme }) => ({
  alignItems: 'center',
  justifyContent: 'center',
  width: theme.icon.sm,
  height: theme.icon.sm,
  flexShrink: 0,
  web: { display: 'inline-flex' },
})

/** The label takes the room the row has. */
export const menuItemLabelStyles: SharedStyleObject = {
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 0,
  minWidth: 0,
}

/** The keys of the row, at its end, quieter than its label: smaller on the web. */
export const menuItemShortcutStyles: ThemeStyle = ({ theme }) => ({
  marginInlineStart: theme.space[3],
  web: { color: theme.text.secondary, fontSize: '0.875em' },
})

/** The chevron of a row with a submenu; it points the way the submenu opens (`dir()`, in the component). */
export const menuItemSubmenuIconStyles: ThemeStyle = ({ theme }) => ({
  marginInlineStart: theme.space[2],
  web: { display: 'inline-flex' },
})

/** The entry: a row and its own control side by side, or a row and its submenu; no bullet on the web. */
export const menuItemEntryStyles: SharedStyleObject = { web: { listStyle: 'none' } }

/** The line of the entry: the row, taking the room its control leaves, and the control. */
export const menuItemEntryRowStyles: SharedStyleObject = {
  flexDirection: 'row',
  alignItems: 'center',
  web: { display: 'flex' },
}

/** The row's own box in its entry: it takes the room the control leaves. */
export const menuItemEntryFillStyles: SharedStyleObject = {
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 'auto',
  minWidth: 0,
  web: { display: 'flex', flexDirection: 'column' },
}

/** The row's own control, beside it. */
export const menuItemSecondaryActionStyles: ThemeStyle = ({ theme }) => ({
  alignItems: 'center',
  flexShrink: 0,
  paddingInlineEnd: theme.space[1],
  web: { display: 'inline-flex' },
})
