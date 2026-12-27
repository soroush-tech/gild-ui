'use client'

import { createContext, useContext } from 'react'
import type {
  TabListContextValue,
  TabValue,
  TabsContextValue as SharedTabsContextValue,
  TabsValueContextValue,
} from '@gild-ui/shared/props/Tabs'
import type { MenuItemData } from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'
import type { LayoutRectangle } from '../base'

// The contexts of the Tabs family, the web's, with one more a phone has today and the web now shares:
// each tab tells its row where it was laid out, which places the indicator, scrolls a scrolling row to
// the selected tab and fits a row's tabs before its menu.

export type { TabContextMenuRequest, TabRowProps, TabValue } from '@gild-ui/shared/props/Tabs'

/** What a `Tab` reads from the `Tabs` it sits in, a tab's menu in rows of `MenuItemData`. */
export type TabsContextValue = SharedTabsContextValue<readonly MenuItemData[]>

export const TabsContext = createContext<TabsContextValue | null>(null)

/** Each tab's position among its siblings - its value when it has none of its own. */
export const TabIndexContext = createContext(0)

/** The `Tabs` a tab sits in: a tab with none is a mistake, so it says so. */
export function useTabsContext(): TabsContextValue {
  const tabs = useContext(TabsContext)
  if (!tabs) throw new Error('A Tab must be inside Tabs.')
  return tabs
}

/** Set by a `TabContext`. */
export const TabsValueContext = createContext<TabsValueContextValue | null>(null)

/** The surrounding `TabContext`'s value, if there is one. */
export const useTabsValue = (): TabsValueContextValue | null => useContext(TabsValueContext)

export const TabListContext = createContext<TabListContextValue | null>(null)

/** The `TabList` these tabs render for, if any - which links them to their panels. */
export const useTabList = (): TabListContextValue | null => useContext(TabListContext)

/**
 * Where a tab tells its row it was laid out. The row gives a new value each time a layout changes, so
 * every tab renders again and the web reads where each now sits: a tab that moved without changing its
 * size (one before it grew) tells its new place too.
 */
export interface TabLayoutReport {
  /** Tells where a tab's box - the tab and the buttons beside it - was laid out in the list. */
  report: (value: TabValue, layout: LayoutRectangle) => void
  /** Tells where the tab itself - its label, which the indicator spans - was laid out in its box. */
  reportLabel: (value: TabValue, layout: LayoutRectangle) => void
  /** Where each tab was laid out, as told so far. */
  layouts: ReadonlyMap<TabValue, LayoutRectangle>
}

export const TabLayoutContext = createContext<TabLayoutReport | null>(null)

/** The report of the `Tabs` a tab sits in, which always gives one. */
export const useTabLayout = (): TabLayoutReport => useContext(TabLayoutContext) as TabLayoutReport
