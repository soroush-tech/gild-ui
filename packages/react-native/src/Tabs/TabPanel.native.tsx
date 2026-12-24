import { getPanelId, getTabId } from '@gild-ui/shared/dom/tabs'
import { tabPanelShouldForwardProp, tabPanelSystemProps } from '@gild-ui/shared/styles/TabPanel'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTabsValue } from '@gild-ui/react-core/Tabs/TabsValueContext'
import type { TabPanelProps } from '@gild-ui/react-core/Tabs/TabPanel/TabPanel.types'

// The phone's TabPanel, over the same props as the web's: a platform `View` named by its tab
// (`aria-labelledby`, its `id`), shown only while its tab is selected. A phone has no `tabpanel` role:
// the panel is a plain view, and the screen reader reads what is in it. A hidden panel is not laid out
// (`display: 'none'`), its content kept with `shouldKeepMounted`. A phone has no tab order: the panel
// takes no focus of its own.

const TabPanelRoot = styled('div', {
  name: 'TabPanel',
  label: 'TabPanel',
  shouldForwardProp: (prop: string) => tabPanelShouldForwardProp(prop) && prop !== 'isHidden',
  systemProps: tabPanelSystemProps,
})(({ isHidden }: { isHidden: boolean }) => (isHidden ? { display: 'none' as const } : {}))

/**
 * @description The content a tab shows, named by its tab, and shown only while its tab is selected.
 * It sits in a `TabContext` beside the `Tabs`, which links the two.
 */
export function TabPanel({
  value,
  children,
  shouldKeepMounted: shouldKeepMountedProp,
  className,
  style,
  ...rest
}: Readonly<TabPanelProps>) {
  const dp = useDefaultProps('TabPanel')
  const shouldKeepMounted = shouldKeepMountedProp ?? dp.shouldKeepMounted ?? false
  const tabs = useTabsValue()
  if (!tabs) throw new Error('A TabPanel must be inside a TabContext.')
  const isSelected = tabs.value === value
  return (
    <TabPanelRoot
      {...rest}
      id={getPanelId(tabs.baseId, value)}
      aria-labelledby={getTabId(tabs.baseId, value)}
      isHidden={!isSelected}
      {...mergeOverrides({ style, className })}
    >
      {isSelected || shouldKeepMounted ? children : null}
    </TabPanelRoot>
  )
}
