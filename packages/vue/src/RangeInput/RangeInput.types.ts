import type { VNodeChild } from 'vue'
import type {
  RangeInputMark as Mark,
  RangeInputOwnProps,
  RangeInputSlot,
} from '@gild-ui/shared/props/RangeInput'
import type { SlotProps, StyleOverride } from '../overrides'

export type {
  RangeInputOwnerState,
  RangeInputSlot,
  RangeInputThemeConfig,
  RangeInputTrack,
  RangeInputValueLabel,
} from '@gild-ui/shared/props/RangeInput'

/** A tick on the rail, with a label under it when it has one: what a Vue render function draws. */
export type RangeInputMark = Mark<VNodeChild>

/**
 * The props of `RangeInput`: its own props, and `modelValue` for `v-model` (`value` still works). The
 * web's `onChange` and `onChangeCommitted` are the `change` and `changeCommitted` emits; a mark's label
 * and what `formatValueLabel` returns are Vue's nodes.
 */
export type RangeInputProps = RangeInputOwnProps & {
  /** The value - a number for one thumb, an array for one per entry - for `v-model`. It wins over `value`. */
  modelValue?: number | readonly number[]
  /** `true` marks every step; or the marks, each with the label it shows under it. Default: `false`. */
  marks?: boolean | readonly RangeInputMark[]
  /** What the label says. Default: the scaled value. */
  formatValueLabel?: (value: number, index: number) => VNodeChild
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<RangeInputSlot>
}

/**
 * What a `RangeInput` emits: `change` as the value changes - its event's `target` is `{ value, name }`,
 * as a form library reads it - with the value and the thumb that moved, as the `onChange` of React,
 * `changeCommitted` when a change is done (on release, and after every key), and `update:modelValue`
 * for `v-model`.
 */
export type RangeInputEmits = {
  change: (event: Event, value: number | number[], activeThumb: number) => true
  changeCommitted: (event: Event, value: number | number[]) => true
  'update:modelValue': (value: number | number[]) => true
}

/** The slots of the `RangeInput` component: none, its parts are its own. */
export type RangeInputSlots = Record<never, never>
