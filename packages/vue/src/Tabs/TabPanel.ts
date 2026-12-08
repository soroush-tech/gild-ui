import { defineComponent, h, inject, type SlotsType } from 'vue'
import { getPanelId, getTabId } from '@gild-ui/shared/dom/tabs'
import {
  tabPanelShouldForwardProp,
  tabPanelStyles,
  tabPanelSystemProps,
} from '@gild-ui/shared/styles/TabPanel'
import { styled } from '../styled'
import { declare, flag, given } from '../props'
import { useDefaultProps } from '../useDefaultProps'
import { TabsValueContext } from './TabsContext'
import type { TabPanelProps, TabPanelSlots } from './TabPanel.types'

const TabPanelRoot = styled('div', {
  name: 'TabPanel',
  label: 'TabPanel',
  shouldForwardProp: tabPanelShouldForwardProp,
  systemProps: tabPanelSystemProps,
})(tabPanelStyles)

/**
 * @description The content a tab shows: a `role="tabpanel"` named by its tab, which in
 * turn `aria-controls` it. Shown only while its tab is selected. It sits in a
 * `TabContext` beside the `Tabs`, which links the two.
 */
export const TabPanel = defineComponent<
  TabPanelProps,
  Record<never, never>,
  string,
  SlotsType<TabPanelSlots>
>(
  (props, { attrs, slots }) => {
    const defaults = useDefaultProps('TabPanel')
    const tabs = inject(TabsValueContext, null)
    if (!tabs) throw new Error('A TabPanel must be inside a TabContext.')
    return () => {
      const { baseId, value } = tabs.value
      const isSelected = value === props.value
      const shouldKeepMounted = props.shouldKeepMounted ?? defaults.value.shouldKeepMounted ?? false
      // Its own attributes first: the role, the id and the name that wire it to its tab win.
      return h(
        TabPanelRoot,
        {
          ...attrs,
          ...given({ bg: props.bg, borderRadius: props.borderRadius }),
          role: 'tabpanel',
          id: getPanelId(baseId, props.value),
          'aria-labelledby': getTabId(baseId, props.value),
          tabindex: 0,
          hidden: !isSelected,
          style: props.style,
        },
        () => (isSelected || shouldKeepMounted ? slots.default?.() : null)
      )
    }
  },
  {
    name: 'TabPanel',
    inheritAttrs: false,
    props: { value: null, ...declare('bg', 'borderRadius', 'style'), shouldKeepMounted: flag },
    slots: {},
  }
)
