'use client'

import { useMemo } from 'react'
import { Tabs } from '../Tabs'
import { TabListContext } from '@gild-ui/react-core/Tabs/TabListContext'
import { assertTabContext, selectThenTell } from '@gild-ui/shared/logic/Tabs'
import { useTabsValue } from '@gild-ui/react-core/Tabs/TabsValueContext'
import type { TabListProps } from '@gild-ui/react-core/Tabs/TabList/TabList.types'

export type { TabListProps } from '@gild-ui/react-core/Tabs/TabList/TabList.types'

/**
 * @description The `Tabs` of a `TabContext`: it shows the context's value and chooses through it,
 * and links each tab to its `TabPanel` - the tab `aria-controls` its panel, which is named by
 * the tab. Everything else is a `Tabs`'.
 */
export function TabList({ onChange, ...rest }: Readonly<TabListProps>) {
  const context = useTabsValue()
  assertTabContext(context)
  const { baseId, value, select } = context
  const link = useMemo(() => ({ baseId }), [baseId])
  return (
    <TabListContext.Provider value={link}>
      <Tabs {...rest} value={value} onChange={selectThenTell(select, onChange)} />
    </TabListContext.Provider>
  )
}
