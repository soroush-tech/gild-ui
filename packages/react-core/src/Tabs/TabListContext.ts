'use client'

import { createContext, useContext } from 'react'
import type { TabListContextValue } from '@gild-ui/shared/props/Tabs'

export type { TabListContextValue } from '@gild-ui/shared/props/Tabs'

export const TabListContext = createContext<TabListContextValue | null>(null)

/** The `TabList` these tabs render for, if any - which links them to their panels. */
export const useTabList = (): TabListContextValue | null => useContext(TabListContext)
