import { useMemo } from 'react'
import { assertTabContext, selectThenTell } from '@gild-ui/shared/logic/Tabs'
import { TabListContext } from '../../../react/src/Tabs/TabListContext'
import { useTabsValue } from '../../../react/src/Tabs/TabsValueContext'
import type { TabListProps } from '../../../react/src/Tabs/TabList/TabList.types'
import { Tabs } from './Tabs.native'

/**
 * @description The `Tabs` of a `TabContext`: it shows the context's value and chooses through it,
 * and links each tab to its `TabPanel`, which is named by the tab. Everything else is a `Tabs`'.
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
