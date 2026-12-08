'use client'

import type { ComponentType } from 'react'
import { space } from '@soroush.tech/styled-system'
import { getPanelId, getTabId } from '@gild-ui/shared/dom/tabs'
import { tabPanelShouldForwardProp } from '@gild-ui/shared/styles/TabPanel'
import { tabsSurfaceSystem } from '@gild-ui/shared/styles/Tabs'
import { BaseView, select } from '../../base'
import { useDefaultProps } from '../../hooks/useDefaultProps'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { systemParsers } from '../../style/systemProps'
import { useTabsValue } from '../TabsContext'
import { tabPanelStyles, type TabPanelStyleProps } from './TabPanel.styles'
import type { TabPanelProps } from '../../../../react/src/Tabs/TabPanel/TabPanel.types'

const TabPanelRoot = styled(BaseView, {
  name: 'TabPanel',
  label: 'TabPanel',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'isHidden' && tabPanelShouldForwardProp(prop, isAttribute),
  systemProps: systemParsers([space, tabsSurfaceSystem]),
})<TabPanelStyleProps>(tabPanelStyles) as unknown as ComponentType<Record<string, unknown>>

/**
 * The content a tab shows, named by its tab, which in turn `aria-controls` it; on the web a
 * `role="tabpanel"` in the page's tab order. Shown only while its tab is selected. It sits in a
 * `TabContext` beside the `Tabs`, which links the two. Its props are `@gild-ui/react`'s.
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
      role={select({ web: 'tabpanel', native: undefined })}
      id={getPanelId(baseId, value)}
      aria-labelledby={getTabId(baseId, value)}
      tabIndex={select({ web: 0, native: undefined })}
      hidden={select({ web: !isSelected, native: undefined })}
      isHidden={!isSelected}
      {...mergeOverrides({ style, className })}
    >
      {isSelected || shouldKeepMounted ? children : null}
    </TabPanelRoot>
  )
}
