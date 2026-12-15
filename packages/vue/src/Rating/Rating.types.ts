import type { RatingOwnProps, RatingSlot } from '@gild-ui/shared/props/Rating'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type { RatingOwnerState, RatingSlot, RatingThemeConfig } from '@gild-ui/shared/props/Rating'

/**
 * The props of `Rating`: its own props, and `modelValue` for `v-model` (`value` still works). The web's
 * `onChange` and `onChangeActive` are the `change` and `changeActive` emits, and its `icon` and
 * `emptyIcon` are slots.
 */
export type RatingProps = RatingOwnProps & {
  /** The rating - `null` for none - for `v-model`. It wins over `value`. */
  modelValue?: number | null
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<RatingSlot>
}

/**
 * What a `Rating` emits: `change` with the event and the rating (`null` when it is cleared), as the
 * `onChange` of React, `changeActive` with the hovered value (`-1` when the pointer leaves), and
 * `update:modelValue` for `v-model`.
 */
export type RatingEmits = {
  change: (event: Event, value: number | null) => true
  changeActive: (event: MouseEvent, value: number) => true
  'update:modelValue': (value: number | null) => true
}

/** The slots of the `Rating` component: the filled item and the empty one, drawn for each item. */
export interface RatingSlots {
  icon?: Slot
  emptyIcon?: Slot
}
