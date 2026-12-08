import { useMemo } from 'react'
import type { TabValue } from '@gild-ui/shared/props/Tabs'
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
  if (!context) throw new Error('A TabList must be inside a TabContext.')
  const { baseId, value, select } = context
  const link = useMemo(() => ({ baseId }), [baseId])
  const handleChange = (next: TabValue) => {
    select(next)
    onChange?.(next)
  }
  return (
    <TabListContext.Provider value={link}>
      <Tabs {...rest} value={value} onChange={handleChange} />
    </TabListContext.Provider>
  )
}
