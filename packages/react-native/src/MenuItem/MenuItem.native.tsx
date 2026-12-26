import { Children, useState, type ReactNode, type SyntheticEvent } from 'react'
import { at, state } from '@umber-style/react-native'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { hasMenuItemTick } from '@gild-ui/shared/styles/MenuItem'
import type { MenuItemRole } from '@gild-ui/shared/props/MenuItem'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { alpha, styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useMenuListContext } from '@gild-ui/react-core/Menu/MenuListContext'
import type { MenuItemProps } from '@gild-ui/react-core/MenuItem/MenuItem.types'
import { Icon } from '../Icon'
import { Tooltip } from '../Tooltip'
import { MenuList } from '../Menu/MenuList.native'

// The phone's MenuItem, over the same props as the web's: a row a finger presses - the platform
// `Pressable` - with its leading icon column, its label and its shortcut. A phone has no keys to walk
// the rows with and no pointer to hover them: a row is highlighted while a finger holds it. A
// `menuitemradio` row is a `radio` to the screen reader and a `menuitemcheckbox` row a `checkbox`,
// the roles a phone knows, with `aria-checked`. A row's submenu opens in place, under the row and set
// in, on a press of the row - a phone has no room beside a menu. Outside a `MenuList` the row is a
// `Select`'s `option`.

type Look = {
  theme: StyleTheme
  color: keyof Theme['palette']
  textColor?: keyof Theme['text']
  disabled: boolean
}

/** The roles of a menu row, as the roles a phone knows. */
const nativeRoles: Record<MenuItemRole, string> = {
  menuitem: 'menuitem',
  menuitemradio: 'radio',
  menuitemcheckbox: 'checkbox',
}

const rowColor = ({
  theme,
  color,
  textColor,
  disabled,
}: Omit<Look, 'theme'> & { theme: Pick<Theme, 'palette' | 'text'> }) => {
  if (disabled) return get(theme, 'text.disabled') as string
  return textColor ? (get(theme, `text.${textColor}`) as string) : theme.palette[color].main
}

const MenuItemRoot = styled('button', {
  name: 'MenuItem',
  label: 'MenuItem',
  shouldForwardProp: createShouldForwardProp([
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
  ]),
})(({
  theme,
  color,
  sizeToken,
  selected,
  highlighted,
  disabled,
  dense,
  disableGutters,
  divider,
  isMenu,
}: Look & {
  sizeToken: keyof Theme['sizes']
  selected: boolean
  highlighted: boolean
  dense: boolean
  disableGutters: boolean
  divider: boolean
  isMenu: boolean
}) => {
  const s = theme.sizes[sizeToken]
  const main = theme.palette[color].main
  const isShaded = !isMenu && !disabled && (selected || highlighted)
  return {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: theme.space[1],
    paddingTop: dense ? theme.space[0.5] : theme.space[s.paddingTop],
    paddingBottom: dense ? theme.space[0.5] : theme.space[s.paddingBottom],
    paddingStart: disableGutters ? 0 : theme.space[s.paddingLeft],
    paddingEnd: disableGutters ? 0 : theme.space[s.paddingRight],
    ...(divider && {
      borderBottomWidth: theme.borderWidths.thin,
      borderBottomColor: theme.border.light,
    }),
    ...(isShaded && { backgroundColor: alpha(main, selected ? 0.16 : 0.12) }),
    // A row is highlighted while a finger holds it.
    ...(disabled ? {} : at(state('pressed'), { backgroundColor: alpha(main, 0.12) })),
  }
})

// The row's text: its label and its shortcut, in the row's color and size.
const MenuItemText = styled('span', {
  label: 'MenuItemText',
  shouldForwardProp: createShouldForwardProp(['tone', 'sizeToken']),
})(
  ({
    theme,
    tone,
    sizeToken,
  }: {
    theme: StyleTheme
    tone: string
    sizeToken: keyof Theme['sizes']
  }) => ({
    color: tone,
    fontSize: theme.fontSizes[theme.sizes[sizeToken].fontSize],
  })
)

// A fixed-width column keeps labels aligned whether or not the checkmark is shown.
const CheckSlot = styled('div', { name: 'MenuItem', slot: 'check', label: 'MenuItemCheck' })({
  width: 18,
})

// The menu row's leading column - kept on every row, empty or not, so labels line up.
const StartIconSlot = styled('div', {
  name: 'MenuItem',
  slot: 'startIcon',
  label: 'MenuItemStartIcon',
})(({ theme }: { theme: StyleTheme }) => ({
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  width: theme.icon.sm,
  height: theme.icon.sm,
}))

const LabelSlot = styled('div', { name: 'MenuItem', slot: 'label', label: 'MenuItemLabel' })({
  flex: 1,
  minWidth: 0,
})

const ShortcutSlot = styled('div', {
  name: 'MenuItem',
  slot: 'shortcut',
  label: 'MenuItemShortcut',
})(({ theme }: { theme: StyleTheme }) => ({ marginStart: theme.space[3] }))

const SubmenuIconSlot = styled('div', {
  name: 'MenuItem',
  slot: 'submenuIcon',
  label: 'MenuItemSubmenuIcon',
})(({ theme }: { theme: StyleTheme }) => ({ marginStart: theme.space[2] }))

// A row and its own control side by side, and its submenu under them.
const EntrySlot = styled('div', { name: 'MenuItem', slot: 'entry', label: 'MenuItemEntry' })({})

const EntryRow = styled('div', { label: 'MenuItemEntryRow' })({
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
})

const RowFill = styled('div', { label: 'MenuItemRowFill' })({ flex: 1, minWidth: 0 })

const SecondaryActionSlot = styled('div', {
  name: 'MenuItem',
  slot: 'secondaryAction',
  label: 'MenuItemSecondaryAction',
})(({ theme }: { theme: StyleTheme }) => ({ paddingEnd: theme.space[1] }))

// A submenu, set in under its row.
const SubmenuBox = styled('div', { label: 'MenuItemSubmenu' })(
  ({ theme }: { theme: StyleTheme }) => ({
    paddingStart: theme.space[2],
  })
)

/** Text drawn in a `Text` of the row; anything else as it is. */
const textOf = (node: ReactNode, tone: string, sizeToken: keyof Theme['sizes']) =>
  typeof node === 'string' || typeof node === 'number' ? (
    <MenuItemText tone={tone} sizeToken={sizeToken}>
      {node}
    </MenuItemText>
  ) : (
    node
  )

/**
 * @description A row of a list. Inside a `MenuList` it is a menu row a finger presses, with a leading
 * icon column, its label and its shortcut; a row with a submenu opens it under itself. Anywhere else
 * it is `Select`'s `option`.
 */
export function MenuItem({
  value,
  children,
  disabled = false,
  selected = false,
  highlighted = false,
  multiple = false,
  color: colorProp,
  textColor: textColorProp,
  size: sizeProp,
  dense: denseProp,
  disableGutters = false,
  divider = false,
  onSelect,
  role = 'menuitem',
  startIcon,
  shortcut,
  note,
  onClick,
  submenu,
  emptyLabel,
  secondaryAction,
  shouldAnnounceSecondaryAction = false,
  className,
  style,
  slotProps,
  // What a keyboard and a document do: accepted and not used on a phone.
  as: _as,
  autoFocus: _autoFocus,
  focusVisibleClassName: _focusVisibleClassName,
  'aria-keyshortcuts': _keyShortcuts,
  ...attributes
}: Readonly<MenuItemProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('MenuItem')
  const menu = useMenuListContext()
  const isMenu = menu !== null
  const color = colorProp ?? menu?.color ?? dp.color ?? themeDefault(theme, 'color', 'primary')
  const size = sizeProp ?? menu?.size ?? dp.size ?? themeDefault(theme, 'size', 'md')
  const textColor = textColorProp ?? menu?.textColor ?? dp.textColor
  const dense = denseProp ?? menu?.dense ?? dp.dense ?? false
  const [isSubmenuOpen, setIsSubmenuOpen] = useState(false)
  const hasSubmenu = isMenu && submenu !== undefined
  const tone = rowColor({ theme, color, textColor, disabled })

  const choose = (event: SyntheticEvent) => {
    if (disabled) return
    // A row with a submenu opens it, or closes it, rather than being chosen.
    if (hasSubmenu) {
      setIsSubmenuOpen((open) => !open)
      return
    }
    if (menu) {
      onClick?.(event as never)
      menu.onActivate(value, event)
    } else if (value !== undefined) {
      onSelect?.(value)
    }
  }

  const rootProps = {
    ...mergeOverrides(slotProps?.root, { style, className }),
    ...attributes,
    'aria-disabled': disabled || undefined,
    color,
    textColor,
    sizeToken: size,
    selected,
    highlighted,
    disabled,
    dense,
    disableGutters,
    divider,
    isMenu,
    onClick: choose,
  }

  if (!isMenu) {
    return (
      <MenuItemRoot {...rootProps} role="option" aria-selected={selected}>
        {multiple && (
          <CheckSlot {...mergeOverrides(slotProps?.check)} aria-hidden>
            {selected && <Icon name="check" size="sm" color={textColor} />}
          </CheckSlot>
        )}
        {textOf(children, tone, size)}
      </MenuItemRoot>
    )
  }

  const isCheckable = role !== 'menuitem'
  const row = (
    <MenuItemRoot
      {...rootProps}
      role={nativeRoles[role]}
      aria-checked={isCheckable ? selected : undefined}
      aria-expanded={hasSubmenu ? isSubmenuOpen : undefined}
    >
      <StartIconSlot {...mergeOverrides(slotProps?.startIcon)} aria-hidden>
        {startIcon ??
          (hasMenuItemTick(role, selected) ? (
            <Icon name="check" size="sm" color={textColor} />
          ) : null)}
      </StartIconSlot>
      <LabelSlot {...mergeOverrides(slotProps?.label)}>{textOf(children, tone, size)}</LabelSlot>
      {shortcut != null && (
        <ShortcutSlot {...mergeOverrides(slotProps?.shortcut)} aria-hidden>
          {textOf(shortcut, get(theme, 'text.secondary') as string, size)}
        </ShortcutSlot>
      )}
      {hasSubmenu && (
        <SubmenuIconSlot {...mergeOverrides(slotProps?.submenuIcon)} aria-hidden>
          <Icon
            name={isSubmenuOpen ? 'expand_more' : 'chevron_right'}
            size="sm"
            color={textColor}
          />
        </SubmenuIconSlot>
      )}
    </MenuItemRoot>
  )
  // The note is the row's tooltip, shown on a long press, and its description to the screen reader.
  const noted = note ? (
    <Tooltip title={note} placement="right" shouldDescribeChild shouldWrapDisabledChild={false}>
      {row}
    </Tooltip>
  ) : (
    row
  )
  const hasSecondaryAction = secondaryAction != null
  if (!hasSubmenu && !hasSecondaryAction && !note) return row
  const hasRows = Children.toArray(submenu).length > 0
  return (
    <EntrySlot {...mergeOverrides(slotProps?.entry)} role="none">
      <EntryRow>
        <RowFill>{noted}</RowFill>
        {hasSecondaryAction && (
          <SecondaryActionSlot
            {...mergeOverrides(slotProps?.secondaryAction)}
            aria-hidden={shouldAnnounceSecondaryAction ? undefined : true}
          >
            {secondaryAction}
          </SecondaryActionSlot>
        )}
      </EntryRow>
      {hasSubmenu && isSubmenuOpen && (
        <SubmenuBox>
          <MenuList>
            {hasRows ? submenu : emptyLabel != null && <MenuItem disabled>{emptyLabel}</MenuItem>}
          </MenuList>
        </SubmenuBox>
      )}
    </EntrySlot>
  )
}
