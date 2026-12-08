'use client'

import {
  Children,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { Icon } from '../Icon'
import { Tooltip } from '../Tooltip'
import { styled } from '../style/styled'
import { dir } from '@umber-style/rtl'
import { useDefaultProps } from '../theme/hooks/useDefaultProps'
import { useTheme } from '../styleEngine'
import { themeDefault } from '@gild-ui/core/theme'
import {
  getMenuItemAria,
  hasMenuItemTick,
  joinMenuItemClassNames,
  menuItemBaseStyles,
  menuItemCheckStyles,
  menuItemDividerStyles,
  menuItemEntryShouldForwardProp,
  menuItemEntryStyles,
  menuItemInteractionStyles,
  menuItemLabelStyles,
  menuItemSecondaryActionStyles,
  menuItemShortcutStyles,
  menuItemShouldForwardProp,
  menuItemSizeStyles,
  menuItemStartIconStyles,
  menuItemSubmenuIconStyles,
  menuItemSubmenuIconTransform,
  type MenuItemRootStyleProps,
} from '@gild-ui/shared/styles/MenuItem'
import { useMenuListContext, type MenuListContextValue } from '../Menu/MenuListContext'
import { mergeOverrides } from '#overrides'
import type { MenuItemProps, MenuItemRole } from './MenuItem.types'
import { Submenu } from './Submenu'
import { useSubmenu } from './useSubmenu'

export type {
  MenuItemColor,
  MenuItemProps,
  MenuItemRole,
  MenuItemSize,
  MenuItemTextColor,
} from './MenuItem.types'

const MenuItemRoot = styled('li', {
  name: 'MenuItem',
  label: 'MenuItem',
  shouldForwardProp: menuItemShouldForwardProp,
})<MenuItemRootStyleProps>(
  menuItemBaseStyles,
  menuItemSizeStyles,
  menuItemDividerStyles,
  menuItemInteractionStyles
)

// A fixed-width slot keeps labels aligned whether or not the checkmark is shown.
const CheckSlot = styled('span', { name: 'MenuItem', slot: 'check', label: 'MenuItemCheck' })(
  menuItemCheckStyles
)

// The menu row's leading column - kept on every row, empty or not, so labels line up.
const StartIconSlot = styled('span', {
  name: 'MenuItem',
  slot: 'startIcon',
  label: 'MenuItemStartIcon',
})(menuItemStartIconStyles)

const LabelSlot = styled('span', { name: 'MenuItem', slot: 'label', label: 'MenuItemLabel' })(
  menuItemLabelStyles
)

const ShortcutSlot = styled('span', {
  name: 'MenuItem',
  slot: 'shortcut',
  label: 'MenuItemShortcut',
})(menuItemShortcutStyles)

// The chevron points the way the submenu opens.
const SubmenuIconSlot = styled('span', {
  name: 'MenuItem',
  slot: 'submenuIcon',
  label: 'MenuItemSubmenuIcon',
})(menuItemSubmenuIconStyles(dir(menuItemSubmenuIconTransform)))

// A row and its submenu sit side by side in a `role="none"` entry - a row can't hold rows - and
// so do a row and its own control, the row taking the room the control leaves.
const EntrySlot = styled('li', {
  name: 'MenuItem',
  slot: 'entry',
  label: 'MenuItemEntry',
  shouldForwardProp: menuItemEntryShouldForwardProp,
})<{ hasSecondaryAction: boolean }>(menuItemEntryStyles)

const SecondaryActionSlot = styled('span', {
  name: 'MenuItem',
  slot: 'secondaryAction',
  label: 'MenuItemSecondaryAction',
})(menuItemSecondaryActionStyles)

// `:focus-visible` isn't universally supported by `matches()` (older jsdom throws),
// so treat an unsupported environment as "not keyboard focus".
function isKeyboardFocus(element: Element): boolean {
  try {
    return element.matches(':focus-visible')
  } catch {
    return false
  }
}

type RowLook = Pick<MenuItemProps, 'color' | 'textColor' | 'size' | 'dense'>

// A row's look: its own prop, then its list's, then theme.components.MenuItem.defaultProps,
// then theme.defaults, then the literal.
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
 * @description A row of a list. Inside a `MenuList` it is a menu row - a `menuitem`
 * (or `menuitemradio` / `menuitemcheckbox`) with a leading icon column, its label and a
 * trailing shortcut, chosen by a click, Enter or Space. Anywhere else it is `Select`'s
 * `<li role="option">` (override via `as`), whose selection, highlight and density props
 * `Select` injects; used on its own it renders a static, styled row.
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
  const menu = useMenuListContext()
  const isMenu = menu !== null
  const { color, size, textColor, dense } = useRowLook(
    { color: colorProp, size: sizeProp, textColor: textColorProp, dense: denseProp },
    menu
  )
  const rootRef = useRef<HTMLLIElement>(null)
  const [isFocusVisible, setIsFocusVisible] = useState(false)
  const fallbackId = useId()
  const hasSubmenu = isMenu && submenu !== undefined
  const {
    isOpen: isSubmenuOpen,
    entryRef,
    listId: submenuId,
    handleRowFocus,
    handleRowKeyDown,
    handleEntryKeyDown,
    handleEntryBlur,
  } = useSubmenu(rootRef, hasSubmenu && !disabled)

  useEffect(() => {
    if (autoFocus) {
      rootRef.current?.focus()
    }
  }, [autoFocus])

  const choose = (event: MouseEvent<HTMLLIElement> | KeyboardEvent<HTMLLIElement>) => {
    // A row with a submenu opens it rather than being chosen.
    if (disabled || hasSubmenu) return
    if (menu) {
      onClick?.(event)
      menu.onActivate(value, event)
    } else if (value !== undefined) {
      onSelect?.(value)
    }
  }

  // Keep focus on the combobox trigger so its `aria-activedescendant` model holds.
  // A menu row takes focus itself, so it lets the press through.
  const handleMouseDown = (event: MouseEvent<HTMLLIElement>) => {
    if (!isMenu) event.preventDefault()
  }

  // Enter chooses on press and Space on release, as a native button does.
  const handleKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    if (handleRowKeyDown(event)) return
    if (event.key === 'Enter') {
      event.preventDefault()
      choose(event)
    } else if (event.key === ' ') {
      event.preventDefault()
    }
  }

  const handleKeyUp = (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key === ' ') choose(event)
  }

  // The pointer moves focus as it goes, so hover and the keys never disagree.
  const handlePointerMove = (event: MouseEvent<HTMLLIElement>) => {
    const row = event.currentTarget
    if (!disabled && row.ownerDocument.activeElement !== row) row.focus()
  }

  const handleFocus = (event: FocusEvent<HTMLLIElement>) => {
    handleRowFocus()
    if (focusVisibleClassName && isKeyboardFocus(event.currentTarget)) {
      setIsFocusVisible(true)
    }
  }

  const handleBlur = () => {
    setIsFocusVisible(false)
  }

  const rootClassName = joinMenuItemClassNames(className, isFocusVisible && focusVisibleClassName)

  const rootProps = {
    ...mergeOverrides(slotProps?.root, { style, className: rootClassName }),
    // Its other `data-*` and `aria-*`: the row is the element with the role. What the row says of
    // itself (`aria-disabled`, `aria-checked`, ...) is written after them and wins.
    ...attributes,
    as,
    ref: rootRef,
    id,
    tabIndex: -1,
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
    'data-testid': dataTestid,
    onMouseDown: handleMouseDown,
    onClick: choose,
    onFocus: handleFocus,
    onBlur: handleBlur,
  }

  if (!isMenu) {
    return (
      <MenuItemRoot {...rootProps} role="option" aria-selected={selected}>
        {multiple && (
          <CheckSlot {...slotProps?.check} aria-hidden>
            {selected && <Icon name="check" size="1.125rem" color="inherit" />}
          </CheckSlot>
        )}
        {children}
      </MenuItemRoot>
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
      as={isEntry ? 'div' : as}
      id={rowId}
      role={role}
      {...getMenuItemAria({
        role,
        selected,
        hasSubmenu,
        isSubmenuOpen,
        submenuId,
        shortcut,
        keyShortcuts,
      })}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onPointerMove={handlePointerMove}
    >
      <StartIconSlot {...slotProps?.startIcon} aria-hidden>
        {startIcon ?? getTick(role, selected)}
      </StartIconSlot>
      <LabelSlot {...slotProps?.label} data-menu-label>
        {children}
      </LabelSlot>
      {shortcut != null && (
        <ShortcutSlot {...slotProps?.shortcut} aria-hidden>
          {shortcut}
        </ShortcutSlot>
      )}
      {hasSubmenu && (
        <SubmenuIconSlot {...slotProps?.submenuIcon} aria-hidden>
          <Icon name="chevron_right" size="sm" color="inherit" />
        </SubmenuIconSlot>
      )}
    </MenuItemRoot>
  )
  // The note is a tooltip, not a native title: it opens over a disabled row, which is only marked
  // disabled and still takes the pointer, and it describes the row the whole time, as a title does.
  // Beside the row it keeps its description in the row's entry, so a menu holds entries alone.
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
  if (!isEntry) return row
  if (!hasSubmenu) {
    return (
      <EntrySlot {...slotProps?.entry} role="none" hasSecondaryAction={hasSecondaryAction}>
        {noted}
        {hasSecondaryAction && (
          <SecondaryActionSlot
            {...slotProps?.secondaryAction}
            aria-hidden={shouldAnnounceSecondaryAction ? undefined : true}
          >
            {secondaryAction}
          </SecondaryActionSlot>
        )}
      </EntrySlot>
    )
  }

  const hasRows = Children.toArray(submenu).length > 0
  return (
    <EntrySlot
      {...slotProps?.entry}
      ref={entryRef}
      role="none"
      hasSecondaryAction={hasSecondaryAction}
      onKeyDown={handleEntryKeyDown}
      onBlur={handleEntryBlur}
    >
      {noted}
      {hasSecondaryAction && (
        <SecondaryActionSlot
          {...slotProps?.secondaryAction}
          aria-hidden={shouldAnnounceSecondaryAction ? undefined : true}
        >
          {secondaryAction}
        </SecondaryActionSlot>
      )}
      {isSubmenuOpen && (
        <Submenu anchorRef={entryRef} listId={submenuId} labelledBy={rowId}>
          {hasRows ? submenu : emptyLabel != null && <MenuItem disabled>{emptyLabel}</MenuItem>}
        </Submenu>
      )}
    </EntrySlot>
  )
}
