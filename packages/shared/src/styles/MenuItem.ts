import { transition } from '@umber-style/motion'
import { alpha, negate } from '@umber-style/core'
import { createShouldForwardProp } from './shouldForwardProp'
import { get } from '@soroush.tech/styled-system'
import type {
  MenuItemColor,
  MenuItemRole,
  MenuItemSize,
  MenuItemTextColor,
} from '../props/MenuItem'
import type { StyleTheme } from '../theme/themes'

/** What the row's styles read: its props, as resolved. */
export interface MenuItemRootStyleProps {
  color: MenuItemColor
  textColor?: MenuItemTextColor
  sizeToken: MenuItemSize
  selected: boolean
  highlighted: boolean
  disabled: boolean
  dense: boolean
  disableGutters: boolean
  divider: boolean
  isMenu: boolean
}

type Styled = MenuItemRootStyleProps & { theme: StyleTheme }

/** The row keeps its own props to itself. */
export const menuItemShouldForwardProp = createShouldForwardProp([
  'color',
  'textColor',
  'sizeToken',
  'selected',
  'highlighted',
  'disabled',
  'dense',
  'disableGutters',
  'divider',
  'isMenu',
])

/** A row: its label and its parts in a line, never wrapped. */
export const menuItemBaseStyles = ({ theme }: Styled) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[1],
  cursor: 'pointer',
  fontFamily: theme.fonts.body,
  lineHeight: theme.lineHeights.base,
  listStyle: 'none',
  userSelect: 'none' as const,
  whiteSpace: 'nowrap' as const,
  ...transition({ property: 'background-color', duration: 120, easing: 'ease' }),
  outline: 'none',
})

/** Its padding and text size, from its size token - less above and below when dense. */
export const menuItemSizeStyles = ({ theme, sizeToken, dense, disableGutters }: Styled) => {
  const s = theme.sizes[sizeToken]
  const verticalPadding = dense ? theme.space[0.5] : undefined
  return {
    paddingTop: verticalPadding ?? theme.space[s.paddingTop],
    paddingBottom: verticalPadding ?? theme.space[s.paddingBottom],
    // A size's left and right are the row's start and end, turned round right to left.
    paddingInlineStart: disableGutters ? 0 : theme.space[s.paddingLeft],
    paddingInlineEnd: disableGutters ? 0 : theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
  }
}

/** A line under the row, with `divider`. */
export const menuItemDividerStyles = ({ theme, divider }: Styled) =>
  divider
    ? {
        borderBottomWidth: theme.borderWidths.thin,
        borderBottomStyle: 'solid' as const,
        borderBottomColor: get(theme, 'border.light'),
      }
    : {}

// A menu row is highlighted while it has focus - the pointer moves focus as it goes, so
// the row under the pointer and the row the keys move are one. A checked row shows its
// tick, not a fill. A disabled row keeps pointer events so its `note` tooltip shows.
const menuStyles = ({ theme, color, textColor, disabled }: Styled) => {
  if (disabled) {
    return { color: get(theme, 'text.disabled'), cursor: 'default' }
  }
  const main = get(theme, `palette.${color}.main`)
  const highlight = { backgroundColor: alpha(main, 0.12) }
  return {
    color: textColor ? get(theme, `text.${textColor}`) : main,
    '&:focus': highlight,
    // The keys' focus is outlined too - the fill alone is too faint to find. Inset, so the
    // scrolling surface never clips it.
    '&:focus-visible': {
      outline: `${theme.borderWidths.base} solid ${main}`,
      outlineOffset: negate(theme.borderWidths.base),
    },
    // A row stays highlighted while its submenu is open.
    '&[aria-expanded="true"]': highlight,
  }
}

/**
 * How it answers: a menu row by its focus, an option by its selection and highlight. Hover and
 * selected shading is derived from the accent palette so menus stay on-theme in both color schemes.
 */
export const menuItemInteractionStyles = (props: Styled) => {
  const { theme, color, textColor, selected, highlighted, disabled, isMenu } = props
  if (isMenu) return menuStyles(props)

  const main = get(theme, `palette.${color}.main`)
  const hoverBg = alpha(main, 0.12)
  const selectedBg = alpha(main, 0.16)
  const activeSelectedBg = alpha(main, 0.24)

  if (disabled) {
    return {
      color: get(theme, 'text.disabled'),
      cursor: 'not-allowed',
      pointerEvents: 'none' as const,
    }
  }

  const baseColor = textColor ? get(theme, `text.${textColor}`) : main
  const selectedBackground = highlighted ? activeSelectedBg : selectedBg
  const idleBackground = highlighted ? hoverBg : 'transparent'
  return {
    color: selected ? main : baseColor,
    backgroundColor: selected ? selectedBackground : idleBackground,
    '&:hover': {
      backgroundColor: selected ? activeSelectedBg : hoverBg,
    },
  }
}

/** A fixed-width slot keeps labels aligned whether or not the checkmark is shown. */
export const menuItemCheckStyles = {
  display: 'inline-flex',
  width: '1.125rem',
  flexShrink: 0,
} as const

/** The menu row's leading column - kept on every row, empty or not, so labels line up. */
export const menuItemStartIconStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: theme.icon.sm,
  height: theme.icon.sm,
  flexShrink: 0,
})

/** The label takes the room the row has. */
export const menuItemLabelStyles = { flex: 1, minWidth: 0 } as const

/** The keys of the row, at its end, quieter than its label. */
export const menuItemShortcutStyles = ({ theme }: { theme: StyleTheme }) => ({
  marginInlineStart: theme.space[3],
  color: get(theme, 'text.secondary'),
  fontSize: '0.875em',
})

/** The chevron of a row with a submenu; `transform` points it the way the submenu opens. */
export const menuItemSubmenuIconStyles =
  (transform?: string) =>
  ({ theme }: { theme: StyleTheme }) => ({
    display: 'inline-flex',
    marginInlineStart: theme.space[2],
    ...(transform !== undefined && { transform }),
  })

/** The chevron's transform in each direction, for the engine's `dir()`: it points the way the submenu opens. */
export const menuItemSubmenuIconTransform = { rtl: 'scaleX(-1)' }

/** The entry keeps whether it holds a control to itself. */
export const menuItemEntryShouldForwardProp = createShouldForwardProp(['hasSecondaryAction'])

/**
 * A row and its submenu sit side by side in a `role="none"` entry - a row can't hold rows - and so do
 * a row and its own control, the row taking the room the control leaves.
 */
export const menuItemEntryStyles = ({ hasSecondaryAction }: { hasSecondaryAction: boolean }) => ({
  listStyle: 'none',
  ...(hasSecondaryAction && {
    display: 'flex',
    alignItems: 'center',
    '& > [role^="menuitem"]': { flex: '1 1 auto', minWidth: 0 },
  }),
})

/** The row's own control, beside it. */
export const menuItemSecondaryActionStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
  paddingInlineEnd: theme.space[1],
})

// --- What a row says --------------------------------------------------------------

export interface MenuItemAriaState {
  role: MenuItemRole
  selected: boolean
  hasSubmenu: boolean
  isSubmenuOpen: boolean
  submenuId: string
  /** The shortcut shown; text is also what is announced. */
  shortcut: unknown
  keyShortcuts?: string
}

/**
 * What a menu row announces: the submenu it opens and whether it's open, whether it's checked, its
 * keys, and why it is off.
 */
export const getMenuItemAria = (state: MenuItemAriaState) => ({
  'aria-haspopup': state.hasSubmenu ? ('menu' as const) : undefined,
  'aria-expanded': state.hasSubmenu ? state.isSubmenuOpen : undefined,
  'aria-controls': state.isSubmenuOpen ? state.submenuId : undefined,
  'aria-checked': state.role === 'menuitem' ? undefined : state.selected,
  'aria-keyshortcuts':
    state.keyShortcuts ?? (typeof state.shortcut === 'string' ? state.shortcut : undefined),
})

/** Whether a row shows a tick in its icon column: a checked radio or checkbox row. */
export const hasMenuItemTick = (role: MenuItemRole, selected: boolean) =>
  role !== 'menuitem' && selected

/** The class names given, without the ones left out - none at all when every one is. */
export const joinMenuItemClassNames = (...names: (string | false | undefined)[]) =>
  names.filter(Boolean).join(' ') || undefined
