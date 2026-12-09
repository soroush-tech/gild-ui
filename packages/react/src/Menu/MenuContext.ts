'use client'

import { createContext, useContext } from 'react'
import { useTheme } from '../styleEngine'
import type { SlotOverride } from '#overrides'
import type { MenuContextValue as SharedMenuContextValue } from '@gild-ui/shared/props/Menu'

/** How a menu's lists are placed and drawn - a submenu opens the way its menu does. */
export type MenuContextValue = SharedMenuContextValue<SlotOverride>

/** Set by a `Menu`. */
export const MenuContext = createContext<MenuContextValue | null>(null)

/** The surrounding menu's settings - or, for a `MenuList` on its own, `Menu`'s defaults. */
export function useMenuContext(): MenuContextValue {
  const theme = useTheme()
  const menu = useContext(MenuContext)
  return (
    menu ?? {
      align: 'start',
      margin: Number.parseFloat(String(theme.space[2])),
      elevation: 8,
      layer: 'modal',
    }
  )
}
