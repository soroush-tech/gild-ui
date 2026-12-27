import {
  computed,
  defineComponent,
  inject,
  provide,
  type ComputedRef,
  type InjectionKey,
  type PropType,
} from 'vue'
import type {
  TabValue,
  TabListContextValue,
  TabsContextValue as SharedTabsContextValue,
  TabsValueContextValue,
} from '@gild-ui/shared/props/Tabs'
import type { MenuItemData } from '../Menu/MenuItems.types'

/** What a `Tab` reads from the `Tabs` it sits in, a tab's menu in rows of `MenuItemData`. */
export type TabsContextValue = SharedTabsContextValue<readonly MenuItemData[]>

// What the parts of a row of tabs give each other: the Vue form of the web's contexts, under these
// keys. Internal - not exported from the entry.

/** What a `Tab` reads from the `Tabs` it sits in. */
export const TabsContext: InjectionKey<ComputedRef<TabsContextValue>> = Symbol('Tabs')

/** Each tab's position among its siblings - its value when it has none of its own. */
export const TabIndexContext: InjectionKey<() => number> = Symbol('TabIndex')

/** Set by a `TabContext`: its value, and the id base its tabs and panels share. */
export const TabsValueContext: InjectionKey<ComputedRef<TabsValueContextValue>> =
  Symbol('TabsValue')

/** Set by a `TabList`: the id base its `TabContext` shares with the `TabPanel`s. */
export const TabListContext: InjectionKey<TabListContextValue> = Symbol('TabList')

/** The `Tabs` a `Tab` sits in. Call it in `setup`. */
export function useTabsContext(): ComputedRef<TabsContextValue> {
  const tabs = inject(TabsContext, null)
  if (!tabs) throw new Error('A Tab must be inside Tabs.')
  return tabs
}

/**
 * Gives what it renders the row it is in, as props, so a tab follows every render of its `Tabs`: no
 * element of its own.
 */
export const TabsProvider = defineComponent(
  (props: { tabs: TabsContextValue }, { slots }) => {
    provide(
      TabsContext,
      computed(() => props.tabs)
    )
    // What is not one of its tabs - the row's own content - is at the first position, as on the web.
    provide(TabIndexContext, () => 0)
    return () => slots.default?.()
  },
  {
    name: 'TabsProvider',
    props: { tabs: { type: Object as PropType<TabsContextValue>, required: true } },
  }
)

/** Gives one child of a `Tabs` its position, and renders it as it is: no element of its own. */
export const TabIndexProvider = defineComponent(
  (props: { index: number }, { slots }) => {
    provide(TabIndexContext, () => props.index)
    return () => slots.default?.()
  },
  { name: 'TabIndexProvider', props: { index: { type: Number, required: true } } }
)

/**
 * The selected value: the owner's - `v-model` first, then `value`, `null` meaning none - or, when
 * neither is given, the component's own.
 */
export function selectionOf(
  props: { modelValue?: TabValue | null; value?: TabValue | null },
  own: TabValue | null
): TabValue | null {
  if (props.modelValue !== undefined) return props.modelValue
  return props.value === undefined ? own : props.value
}
