'use client'

import { createContext, useContext } from 'react'
import type { TabsContextValue } from '@gild-ui/shared/props/Tabs'

export type { TabRowProps, TabValue, TabsContextValue } from '@gild-ui/shared/props/Tabs'

export const TabsContext = createContext<TabsContextValue | null>(null)

/** Each tab's position among its siblings - its value when it has none of its own. */
export const TabIndexContext = createContext(0)

export function useTabsContext(): TabsContextValue {
  const tabs = useContext(TabsContext)
  if (!tabs) throw new Error('A Tab must be inside Tabs.')
  return tabs
}
