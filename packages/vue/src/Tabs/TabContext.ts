import { computed, defineComponent, provide, ref, useId, type SlotsType } from 'vue'
import type { TabValue } from '@gild-ui/shared/props/Tabs'
import { declare } from '../props'
import { TabsValueContext, selectionOf } from './TabsContext'
import type { TabContextEmits, TabContextProps, TabContextSlots } from './Tabs.types'

/**
 * @description Holds which tab is selected for a `TabList` and the `TabPanel`s beside it, so
 * the two can sit apart in the tree - the tabs in a header, the panels in the body - and
 * still be linked (`aria-controls`, `aria-labelledby`). It renders no element of its own;
 * `v-model` holds the value.
 */
export const TabContext = defineComponent<
  TabContextProps,
  TabContextEmits,
  string,
  SlotsType<TabContextSlots>
>(
  (props, { emit, slots }) => {
    const own = ref<TabValue | null>(props.defaultValue ?? null)
    const baseId = useId()
    provide(
      TabsValueContext,
      computed(() => ({
        value: selectionOf(props, own.value),
        select: (next: TabValue) => {
          own.value = next
          emit('update:modelValue', next)
          emit('change', next)
        },
        baseId,
      }))
    )
    return () => slots.default?.()
  },
  {
    name: 'TabContext',
    props: declare('value', 'defaultValue', 'modelValue'),
    emits: { change: () => true, 'update:modelValue': () => true },
    slots: {},
  }
)
