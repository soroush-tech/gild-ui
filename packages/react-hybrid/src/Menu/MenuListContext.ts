'use client'

import { createContext, useContext, type SyntheticEvent } from 'react'
import type { MenuListContextValue as SharedMenuListContextValue } from '@gild-ui/shared/props/MenuList'

export type { MenuItemValue } from '@gild-ui/shared/props/MenuList'

/** What a row reads from the list it sits in: what it looks like, and whom to tell it was chosen. */
export type MenuListContextValue = SharedMenuListContextValue<SyntheticEvent>

/**
 * Present inside a `MenuList`. A `MenuItem` that finds it renders as a menu row (`menuitem`); without
 * it, the row is `Select`'s `option`.
 */
export const MenuListContext = createContext<MenuListContextValue | null>(null)

export const useMenuListContext = (): MenuListContextValue | null => useContext(MenuListContext)
