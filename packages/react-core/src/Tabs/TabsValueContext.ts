'use client'

import { createContext, useContext } from 'react'
import type { TabsValueContextValue } from '@gild-ui/shared/props/Tabs'

export type { TabsValueContextValue } from '@gild-ui/shared/props/Tabs'

/** Set by a `TabContext`. */
export const TabsValueContext = createContext<TabsValueContextValue | null>(null)

/** The surrounding `TabContext`'s value, if there is one. */
export const useTabsValue = (): TabsValueContextValue | null => useContext(TabsValueContext)
