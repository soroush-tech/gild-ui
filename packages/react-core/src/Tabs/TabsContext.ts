'use client'

import { createContext, useContext } from 'react'
import type { TabsContextValue as SharedTabsContextValue } from '@gild-ui/shared/props/Tabs'
import type { MenuItemData } from '../Menu/MenuItems/MenuItems.types'

export type { TabContextMenuRequest, TabRowProps, TabValue } from '@gild-ui/shared/props/Tabs'

/** What a `Tab` reads from the `Tabs` it sits in, a tab's menu in rows of `MenuItemData`. */
export type TabsContextValue = SharedTabsContextValue<readonly MenuItemData[]>

export const TabsContext = createContext<TabsContextValue | null>(null)

/** Each tab's position among its siblings - its value when it has none of its own. */
export const TabIndexContext = createContext(0)

export function useTabsContext(): TabsContextValue {
  const tabs = useContext(TabsContext)
  if (!tabs) throw new Error('A Tab must be inside Tabs.')
  return tabs
}
