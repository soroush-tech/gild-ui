'use client'

import { useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import {
  createTypeahead,
  getMenuAutoFocusRow,
  getMenuKeyTarget,
  getOwnRows,
} from '@gild-ui/shared/dom/menu'
import {
  menuListShouldForwardProp,
  menuListStyles,
  menuListSystemProps,
} from '@gild-ui/shared/styles/MenuList'
import { MenuActivationContext } from '@gild-ui/react-core/Menu/MenuActivationContext'
import {
  MenuListContext,
  useMenuListContext,
  type MenuListContextValue,
} from '@gild-ui/react-core/Menu/MenuListContext'
import type { MenuListProps } from '@gild-ui/react-core/Menu/MenuList/MenuList.types'

export type { MenuItemValue } from '@gild-ui/react-core/Menu/MenuListContext'
export type { MenuListProps } from '@gild-ui/react-core/Menu/MenuList/MenuList.types'

// The space and layout props come after the list's own styles, so an instance's `p` or
// `m` wins over the defaults.
const MenuListRoot = styled('ul', {
  name: 'MenuList',
  label: 'MenuList',
  shouldForwardProp: menuListShouldForwardProp,
  systemProps: menuListSystemProps,
})<MenuListProps>(menuListStyles)

/**
 * @description A `role="menu"` list that owns the keyboard: the arrow keys, Home and End
 * move focus between its own rows, skipping disabled ones; typing jumps to a row by its
 * label. Rows are found in the DOM by their nearest `role="menu"`, so a nested submenu's
 * rows are never this list's. Renders in place - `Menu` floats one next to a trigger.
 */
export function MenuList({
  children,
  onSelect,
  shouldWrap: shouldWrapProp,
  shouldAutoFocus = false,
  color,
  textColor,
  size,
  dense,
  onKeyDown,
  style,
  className,
  ...rest
}: Readonly<MenuListProps>) {
  const listRef = useRef<HTMLUListElement>(null)
  const [typeahead] = useState(() => createTypeahead())
  const onMenuActivate = useContext(MenuActivationContext)
  // A submenu's list sits inside its parent's: a choice there is the parent's choice too, and
  // its rows take the parent's look unless it sets its own.
  const parent = useMenuListContext()
  // Resolution: explicit prop → the parent list's → theme.components.MenuList.defaultProps.
  const dp = useDefaultProps('MenuList')
  const shouldWrap = shouldWrapProp ?? dp.shouldWrap ?? true
  const rowColor = color ?? parent?.color ?? dp.color
  const rowTextColor = textColor ?? parent?.textColor ?? dp.textColor
  const rowSize = size ?? parent?.size ?? dp.size
  const rowDense = dense ?? parent?.dense ?? dp.dense

  useEffect(() => {
    const list = listRef.current
    if (!shouldAutoFocus || !list) return
    const target = getMenuAutoFocusRow(list) ?? list
    // A menu open on mount (open by default, or from code) must not scroll the page to itself.
    target.focus({ preventScroll: true })
  }, [shouldAutoFocus])

  const context = useMemo<MenuListContextValue>(
    () => ({
      onActivate: (value, event) => {
        if (value !== undefined) onSelect?.(value)
        if (parent) parent.onActivate(value, event)
        else onMenuActivate?.(value, event)
      },
      color: rowColor,
      textColor: rowTextColor,
      size: rowSize,
      dense: rowDense,
    }),
    [onSelect, onMenuActivate, parent, rowColor, rowTextColor, rowSize, rowDense]
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const list = event.currentTarget
    // A key pressed in a nested submenu bubbles through here; that list handles its own.
    if ((event.target as HTMLElement).closest('[role="menu"]') !== list) return

    // The app's handler goes first and can keep the key from the list by preventing it.
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    const { target, isHandled } = getMenuKeyTarget(
      event,
      getOwnRows(list),
      list.ownerDocument.activeElement,
      shouldWrap,
      typeahead
    )
    if (isHandled) event.preventDefault()
    target?.focus()
  }

  return (
    <MenuListContext.Provider value={context}>
      <MenuListRoot
        style={style}
        className={className}
        {...rest}
        ref={listRef}
        role="menu"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        {children}
      </MenuListRoot>
    </MenuListContext.Provider>
  )
}
