import type { TabsProps } from '../Tabs/Tabs.types'

export type TabListProps = Omit<TabsProps, 'value' | 'defaultValue'>
