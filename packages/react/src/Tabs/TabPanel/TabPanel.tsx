'use client'

import type { SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import { type Theme } from '@gild-ui/shared/theme/themes'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTabsValue } from '@gild-ui/react-core/Tabs/TabsValueContext'
import { getPanelId, getTabId } from '@gild-ui/shared/dom/tabs'
import {
  tabPanelShouldForwardProp,
  tabPanelStyles,
  tabPanelSystemProps,
} from '@gild-ui/shared/styles/TabPanel'
import type { TabPanelProps } from '@gild-ui/react-core/Tabs/TabPanel/TabPanel.types'

export type { TabPanelProps } from '@gild-ui/react-core/Tabs/TabPanel/TabPanel.types'

const TabPanelRoot = styled('div', {
  name: 'TabPanel',
  label: 'TabPanel',
  shouldForwardProp: tabPanelShouldForwardProp,
  systemProps: tabPanelSystemProps,
})<SpaceProps & { bg?: keyof Theme['background']; borderRadius?: keyof Theme['radii'] }>(
  tabPanelStyles
)

/**
 * @description The content a tab shows: a `role="tabpanel"` named by its tab, which in
 * turn `aria-controls` it. Shown only while its tab is selected. It sits in a
 * `TabContext` beside the `Tabs`, which links the two.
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
  const { baseId } = tabs
  const isSelected = tabs.value === value
  return (
    // Its own attributes first: the role, the id and the name that wire it to its tab win.
    <TabPanelRoot
      {...rest}
      role="tabpanel"
      id={getPanelId(baseId, value)}
      aria-labelledby={getTabId(baseId, value)}
      tabIndex={0}
      hidden={!isSelected}
      style={style}
      className={className}
    >
      {isSelected || shouldKeepMounted ? children : null}
    </TabPanelRoot>
  )
}
