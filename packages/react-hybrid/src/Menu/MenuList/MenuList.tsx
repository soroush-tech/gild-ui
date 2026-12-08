'use client'

import { useContext, useMemo, type ComponentType } from 'react'
import { layout, space } from '@soroush.tech/styled-system'
import { menuListShouldForwardProp } from '@gild-ui/shared/styles/MenuList'
import { BaseView, useMenuListKeys } from '../../base'
import { useDefaultProps } from '../../hooks/useDefaultProps'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { systemParsers } from '../../style/systemProps'
import { MenuActivationContext } from '../MenuActivationContext'
import { MenuListContext, useMenuListContext, type MenuListContextValue } from '../MenuListContext'
import { menuListStyles } from './MenuList.styles'
import type { MenuListProps } from '../../../../react/src/Menu/MenuList/MenuList.types'

export type { MenuItemValue } from '../MenuListContext'

// The space and layout props come after the list's own styles, so an instance's `p` or `m` wins over
// the defaults. `size` is the rows' density here, not the layout props' width and height.
const MenuListRoot = styled(BaseView, {
  name: 'MenuList',
  label: 'MenuList',
  shouldForwardProp: menuListShouldForwardProp,
  systemProps: systemParsers([space, layout]),
  ownProps: ['size'],
})(...menuListStyles) as unknown as ComponentType<Record<string, unknown>>

/**
 * A `role="menu"` list of rows that gives them its look and tells its menu - or the list it sits in -
 * which was chosen. On the web it owns the keyboard: the arrow keys, Home and End move the focus between
 * its own rows, skipping disabled ones, and typing jumps to a row by its label; a phone's finger presses
 * the row it wants. Renders in place - `Menu` floats one next to a trigger. Its props are
 * `@gild-ui/react`'s.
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
  const onMenuActivate = useContext(MenuActivationContext)
  // A submenu's list sits inside its parent's: a choice there is the parent's choice too, and its rows
  // take the parent's look unless it sets its own.
  const parent = useMenuListContext()
  // Resolution: explicit prop -> the parent list's -> theme.components.MenuList.defaultProps.
  const dp = useDefaultProps('MenuList')
  const shouldWrap = shouldWrapProp ?? dp.shouldWrap ?? true
  const rowColor = color ?? parent?.color ?? dp.color
  const rowTextColor = textColor ?? parent?.textColor ?? dp.textColor
  const rowSize = size ?? parent?.size ?? dp.size
  const rowDense = dense ?? parent?.dense ?? dp.dense
  const keys = useMenuListKeys({ shouldWrap, shouldAutoFocus, onKeyDown })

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

  return (
    <MenuListContext.Provider value={context}>
      <MenuListRoot
        as="ul"
        {...mergeOverrides({ style, className })}
        {...rest}
        {...keys}
        role="menu"
      >
        {children}
      </MenuListRoot>
    </MenuListContext.Provider>
  )
}
