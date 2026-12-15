import { defineComponent, h, inject, provide, type SlotsType } from 'vue'
import type { TabValue } from '@gild-ui/shared/props/Tabs'
import { Tabs } from './Tabs'
import { TabListContext, TabsValueContext } from './TabsContext'
import type { TabListEmits, TabListProps, TabListSlots } from './Tabs.types'

/**
 * @description The `Tabs` of a `TabContext`: it shows the context's value and chooses through it,
 * and links each tab to its `TabPanel` - the tab `aria-controls` its panel, which is named by the
 * tab. Everything else is a `Tabs`'.
 */
export const TabList = defineComponent<TabListProps, TabListEmits, string, SlotsType<TabListSlots>>(
  (_props, { attrs, emit, slots }) => {
    const context = inject(TabsValueContext, null)
    if (!context) throw new Error('A TabList must be inside a TabContext.')
    provide(TabListContext, { baseId: context.value.baseId })
    const handleChange = (next: TabValue) => {
      context.value.select(next)
      emit('change', next)
    }
    return () => {
      // Every prop of a `Tabs` but its value, which is the context's.
      const forwarded: Record<string, unknown> = {
        ...attrs,
        value: context.value.value,
        onChange: handleChange,
        onTabClose: (value: TabValue) => emit('tabClose', value),
      }
      return h(Tabs, forwarded, slots)
    }
  },
  {
    name: 'TabList',
    inheritAttrs: false,
    emits: { change: () => true, tabClose: () => true },
    slots: {},
  }
)
