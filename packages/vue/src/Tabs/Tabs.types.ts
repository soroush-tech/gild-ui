import type { Component } from 'vue'
import type { SpaceProps } from '@soroush.tech/styled-system'
import type { TabValue, TabsOwnProps, TabsSlot } from '@gild-ui/shared/props/Tabs'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  TabValue,
  TabsActions,
  TabsOrientation,
  TabsOverflowBehavior,
  TabsOwnerState,
  TabsScrollButtons,
  TabsSlot,
  TabsThemeConfig,
  TabsVariant,
} from '@gild-ui/shared/props/Tabs'

/** The components a `Tabs` draws in place of its own: `scrollButton` takes `TabScrollButton`'s props. */
export interface TabsElements {
  scrollButton?: Component
}

/**
 * The props of `Tabs`: its own props, the space props, `modelValue` for `v-model` (`value` still
 * works), `slots`, `style` and `slotProps`. The tabs are the default slot and the row's own content
 * the `startContent` and `endContent` slots; `class`, `style` and the space props go on the root, and
 * `id`, `data-*` and `aria-*` on the `tablist` (on the `nav` itself in a navigation). Its template ref
 * exposes `updateIndicator()` and `updateOverflow()`, the web's `action`.
 */
export type TabsProps = TabsOwnProps &
  SpaceProps & {
    modelValue?: TabValue | null
    /** Components in place of its own: `scrollButton` - a button that takes `TabScrollButton`'s props. */
    slots?: TabsElements
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<TabsSlot>
    'data-testid'?: string
  }

/** The slots of the `Tabs` component: its `Tab`s, and the row's own content before and after them. */
export interface TabsSlots {
  default?: Slot
  startContent?: Slot
  endContent?: Slot
}

/**
 * What a `Tabs` emits: `change` with a tab's value when it is chosen, as the `onChange` of React
 * fires, `update:modelValue` for `v-model`, and `tabClose` with a closable tab's value when its close
 * button, a middle click or Delete closes it (removing it is the app's).
 */
export type TabsEmits = {
  change: (value: TabValue) => true
  'update:modelValue': (value: TabValue) => true
  tabClose: (value: TabValue) => true
}

/** The props of `TabList`: a `Tabs`' but its value, which is its `TabContext`'s. */
export type TabListProps = Omit<TabsProps, 'value' | 'defaultValue' | 'modelValue'>

/** The slots of `TabList`: a `Tabs`'. */
export type TabListSlots = TabsSlots

/** What a `TabList` emits: a `Tabs`' `change` and `tabClose`. */
export type TabListEmits = Omit<TabsEmits, 'update:modelValue'>

/** What `TabContext` takes: the selection, and `modelValue` for `v-model` (`value` still works). */
export type TabContextProps = {
  /** The selected tab's value - `null` for none. Controlled with the `change` event. */
  value?: TabValue | null
  /** The selected tab's value at first, when uncontrolled. */
  defaultValue?: TabValue | null
  modelValue?: TabValue | null
}

/** The slots of `TabContext`: the `TabList` and the `TabPanel`s, anywhere inside. */
export interface TabContextSlots {
  default?: Slot
}

/** What a `TabContext` emits: `change` with a tab's value when it is chosen, and `update:modelValue`. */
export type TabContextEmits = {
  change: (value: TabValue) => true
  'update:modelValue': (value: TabValue) => true
}
