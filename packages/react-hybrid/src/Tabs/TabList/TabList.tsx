'use client'

import { useMemo } from 'react'
import { assertTabContext, selectThenTell } from '@gild-ui/shared/logic/Tabs'
import { Tabs } from '../Tabs/Tabs'
import { TabListContext, useTabsValue } from '../TabsContext'
import type { TabListProps } from '../../../../react/src/Tabs/TabList/TabList.types'

/**
 * The `Tabs` of a `TabContext`: it shows the context's value and chooses through it, and links each tab
 * to its `TabPanel` - the tab `aria-controls` its panel, which is named by the tab. Everything else is a
 * `Tabs`'. Its props are `@gild-ui/react`'s.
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
