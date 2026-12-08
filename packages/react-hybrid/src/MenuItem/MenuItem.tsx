'use client'

import { Children, useId, useRef, type ComponentType, type SyntheticEvent } from 'react'
import { dir } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import {
  getMenuItemAria,
  hasMenuItemTick,
  menuItemShouldForwardProp,
  menuItemSubmenuIconTransform,
} from '@gild-ui/shared/styles/MenuItem'
import { menuItemElements } from '@gild-ui/shared/elements/MenuItem'
import type { MenuItemRole } from '@gild-ui/shared/props/MenuItem'
import {
  BaseInline,
  BasePressable,
  BaseView,
  TextScope,
  nativeRole,
  select,
  useMenuRow,
} from '../base'
import { useTheme } from '../engine/styleEngine'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { Icon } from '../Icon'
import { useMenuListContext, type MenuListContextValue } from '../Menu/MenuListContext'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { Tooltip } from '../Tooltip'
import {
  menuItemCheckStyles,
  menuItemEntryFillStyles,
  menuItemEntryRowStyles,
  menuItemEntryStyles,
  menuItemLabelStyles,
  menuItemSecondaryActionStyles,
  menuItemShortcutStyles,
  menuItemStartIconStyles,
  menuItemStyles,
  menuItemSubmenuIconStyles,
  menuItemTone,
} from './MenuItem.styles'
import { Submenu } from './Submenu'
import { useSubmenu } from './useSubmenu'
import type { MenuItemProps } from '../../../react/src/MenuItem/MenuItem.types'

type Loose = ComponentType<Record<string, unknown>>

// The row: what a finger presses on a phone; on the web an `li` (a `div` in an entry), which the
// keyboard reaches through its list.
const MenuItemRoot = styled(BasePressable, {
  ...menuItemElements.root,
  shouldForwardProp: (prop) => prop !== 'isSubmenuOpen' && menuItemShouldForwardProp(prop),
})(...menuItemStyles) as unknown as Loose

// A fixed-width slot keeps labels aligned whether or not the checkmark is shown.
const CheckSlot = styled(
  BaseInline,
  menuItemElements.check
)(menuItemCheckStyles) as unknown as Loose

// The menu row's leading column - kept on every row, empty or not, so labels line up.
const StartIconSlot = styled(
  BaseInline,
  menuItemElements.startIcon
)(menuItemStartIconStyles) as unknown as Loose

const LabelSlot = styled(
  BaseInline,
  menuItemElements.label
)(menuItemLabelStyles) as unknown as Loose

const ShortcutSlot = styled(
  BaseInline,
  menuItemElements.shortcut
)(menuItemShortcutStyles) as unknown as Loose

// The chevron points the way the submenu opens.
const SubmenuIconSlot = styled(BaseInline, menuItemElements.submenuIcon)(
  menuItemSubmenuIconStyles,
  { transform: dir(menuItemSubmenuIconTransform) }
) as unknown as Loose

// A row and its submenu sit in a `role="none"` entry - a row can't hold rows - and so do a row and its
// own control, the row taking the room the control leaves.
const EntrySlot = styled(BaseView, {
  name: menuItemElements.entry.name,
  slot: menuItemElements.entry.slot,
  label: menuItemElements.entry.label,
})(menuItemEntryStyles) as unknown as Loose

const EntryRow = styled(BaseView, { label: 'MenuItemEntryRow' })(
  menuItemEntryRowStyles
) as unknown as Loose

const RowFill = styled(BaseView, { label: 'MenuItemRowFill' })(
  menuItemEntryFillStyles
) as unknown as Loose

const SecondaryActionSlot = styled(
  BaseInline,
  menuItemElements.secondaryAction
)(menuItemSecondaryActionStyles) as unknown as Loose

// A phone measures the entry in the window to place the submenu: it must not be left out of its views.
const measured = select<Record<string, unknown>>({ web: {}, native: { collapsable: false } })

// The tick of a `Select`'s option with `multiple`: the web's em-based size, a phone's points.
const checkSize = select<string | number>({ web: '1.125rem', native: 18 })

type RowLook = Pick<MenuItemProps, 'color' | 'textColor' | 'size' | 'dense'>

// A row's look: its own prop, then its list's, then theme.components.MenuItem.defaultProps, then
// theme.defaults, then the literal.
function useRowLook(own: RowLook, menu: MenuListContextValue | null) {
  const theme = useTheme()
  const dp = useDefaultProps('MenuItem')
  return {
    color: own.color ?? menu?.color ?? dp.color ?? themeDefault(theme, 'color', 'primary'),
    size: own.size ?? menu?.size ?? dp.size ?? themeDefault(theme, 'size', 'md'),
    textColor: own.textColor ?? menu?.textColor ?? dp.textColor,
    dense: own.dense ?? menu?.dense ?? dp.dense ?? false,
  }
}

// A checked radio or checkbox row shows a tick in the icon column.
const getTick = (role: MenuItemRole, selected: boolean) =>
  hasMenuItemTick(role, selected) ? <Icon name="check" size="sm" color="inherit" /> : null

/**
 * A row of a list. Inside a `MenuList` it is a menu row - a `menuitem` (or `menuitemradio` /
 * `menuitemcheckbox`, a radio and a checkbox to a phone's screen reader) with a leading icon column, its
 * label and a trailing shortcut, chosen by a press (a click, Enter or Space on the web). A row with a
 * `submenu` opens it beside itself, or under itself where there is no room beside it. Anywhere else it
 * is `Select`'s `role="option"`, whose selection, highlight and density props `Select` injects. Its
 * props are `@gild-ui/react`'s.
 */
export function MenuItem({
  value,
  children,
  as,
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
  autoFocus = false,
  focusVisibleClassName,
  onSelect,
  role = 'menuitem',
  startIcon,
  shortcut,
  'aria-keyshortcuts': keyShortcuts,
  note,
  onClick,
  submenu,
  emptyLabel,
  secondaryAction,
  shouldAnnounceSecondaryAction = false,
  id,
  className,
  style,
  slotProps,
  'data-testid': dataTestid,
  ...attributes
}: Readonly<MenuItemProps>) {
  const theme = useTheme()
  const menu = useMenuListContext()
  const isMenu = menu !== null
  const { color, size, textColor, dense } = useRowLook(
    { color: colorProp, size: sizeProp, textColor: textColorProp, dense: denseProp },
    menu
  )
  const rowRef = useRef<unknown>(null)
  const entryRef = useRef<unknown>(null)
  const fallbackId = useId()
  const hasSubmenu = isMenu && submenu !== undefined
  const submenuState = useSubmenu()
  const isSubmenuOpen = submenuState.isOpen
  const {
    rowProps,
    entryProps,
    className: rowClassName,
  } = useMenuRow({
    rowRef,
    isMenu,
    disabled,
    autoFocus,
    className,
    focusVisibleClassName,
    submenu: {
      isEnabled: hasSubmenu && !disabled,
      isOpen: isSubmenuOpen,
      listId: submenuState.listId,
      onOpen: submenuState.open,
      onClose: submenuState.close,
    },
  })
  // The colour and the type a phone's texts and icons take from the row (the web's inherit them).
  const scope = {
    color: menuItemTone(theme, { color, textColor, selected, disabled, isMenu }),
    fontSize: theme.sizes[size].fontSize,
    lineHeight: 'base',
    fontFamily: 'body',
  } as const

  const choose = (event: SyntheticEvent) => {
    if (disabled) return
    // A row with a submenu opens it rather than being chosen.
    if (hasSubmenu) {
      submenuState.open()
      return
    }
    if (menu) {
      onClick?.(event as never)
      menu.onActivate(value, event)
    } else if (value !== undefined) {
      onSelect?.(value)
    }
  }

  const rowAs = as ?? 'li'
  const rootProps = {
    ...mergeOverrides(slotProps?.root, { style, className: rowClassName }),
    // Its other `data-*` and `aria-*`: the row is the element with the role. What the row says of
    // itself (`aria-disabled`, `aria-checked`, ...) is written after them and wins.
    ...attributes,
    ref: rowRef,
    id,
    ...rowProps,
    'aria-disabled': disabled || undefined,
    'data-value': value,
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
    isSubmenuOpen,
    'data-testid': dataTestid,
    onClick: choose,
  }

  if (!isMenu) {
    return (
      <TextScope {...scope}>
        <MenuItemRoot {...rootProps} as={rowAs} role="option" aria-selected={selected}>
          {multiple && (
            <CheckSlot {...mergeOverrides(slotProps?.check)} aria-hidden>
              {selected && <Icon name="check" size={checkSize} color="inherit" />}
            </CheckSlot>
          )}
          {children}
        </MenuItemRoot>
      </TextScope>
    )
  }

  const rowId = id ?? fallbackId
  const hasSecondaryAction = secondaryAction != null
  const hasNote = Boolean(note)
  const isEntry = hasSubmenu || hasSecondaryAction || hasNote
  // In an entry - beside its submenu or its own control - the row is a div: the entry is the li.
  const row = (
    <MenuItemRoot
      {...rootProps}
      as={isEntry ? 'div' : rowAs}
      id={rowId}
      role={nativeRole(role)}
      {...getMenuItemAria({
        role,
        selected,
        hasSubmenu,
        isSubmenuOpen,
        submenuId: submenuState.listId,
        shortcut,
        keyShortcuts,
      })}
    >
      <StartIconSlot {...mergeOverrides(slotProps?.startIcon)} aria-hidden>
        {startIcon ?? getTick(role, selected)}
      </StartIconSlot>
      <LabelSlot {...mergeOverrides(slotProps?.label)} data-menu-label>
        {children}
      </LabelSlot>
      {shortcut != null && (
        <TextScope color={theme.text.secondary}>
          <ShortcutSlot {...mergeOverrides(slotProps?.shortcut)} aria-hidden>
            {shortcut}
          </ShortcutSlot>
        </TextScope>
      )}
      {hasSubmenu && (
        <SubmenuIconSlot {...mergeOverrides(slotProps?.submenuIcon)} aria-hidden>
          <Icon name="chevron_right" size="sm" color="inherit" />
        </SubmenuIconSlot>
      )}
    </MenuItemRoot>
  )
  if (!isEntry) return <TextScope {...scope}>{row}</TextScope>

  // The note is a tooltip, not a native title: it opens over a disabled row, which is only marked
  // disabled and still takes the pointer (a long press on a phone), and it describes the row the whole
  // time. Beside the row it keeps its description in the row's entry, so a menu holds entries alone.
  const noted = hasNote ? (
    <Tooltip
      title={note}
      placement="right"
      isInteractive={false}
      shouldDescribeChild
      isDescriptionPersistent
      shouldWrapDisabledChild={false}
    >
      {row}
    </Tooltip>
  ) : (
    row
  )
  const hasRows = Children.toArray(submenu).length > 0
  return (
    <EntrySlot
      {...mergeOverrides(slotProps?.entry)}
      as="li"
      ref={entryRef}
      role="none"
      {...measured}
      {...(hasSubmenu && entryProps)}
    >
      <EntryRow>
        <RowFill>
          <TextScope {...scope}>{noted}</TextScope>
        </RowFill>
        {hasSecondaryAction && (
          <SecondaryActionSlot
            {...mergeOverrides(slotProps?.secondaryAction)}
            aria-hidden={shouldAnnounceSecondaryAction ? undefined : true}
          >
            {secondaryAction}
          </SecondaryActionSlot>
        )}
      </EntryRow>
      {isSubmenuOpen && (
        <Submenu
          anchor={() => entryRef.current}
          listId={submenuState.listId}
          labelledBy={rowId}
          onClose={submenuState.close}
        >
          {hasRows ? submenu : emptyLabel != null && <MenuItem disabled>{emptyLabel}</MenuItem>}
        </Submenu>
      )}
    </EntrySlot>
  )
}
