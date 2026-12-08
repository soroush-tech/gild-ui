import { styled } from '../../../react/src/style/styled'
import { MenuList } from './MenuList.native'

// The list of a menu, under a slot of its own: `theme.components.Menu.styleOverrides.list` styles
// every list of every menu.
export const MenuListSlot = styled(MenuList, {
  name: 'Menu',
  slot: 'list',
  label: 'MenuListSlot',
})()
