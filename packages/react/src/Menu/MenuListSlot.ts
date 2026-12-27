'use client'

import { styled } from '@gild-ui/react-core/style/styled'
import { MenuList } from './MenuList'

// The list of a menu, under a slot of its own: `theme.components.Menu.styleOverrides.list` styles
// every list of every menu - the first one and each submenu's.
export const MenuListSlot = styled(MenuList, {
  name: 'Menu',
  slot: 'list',
  label: 'MenuListSlot',
})()
