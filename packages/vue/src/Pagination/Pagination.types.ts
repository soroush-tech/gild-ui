import type { HTMLAttributes } from 'vue'
import type { PaginationOwnProps, PaginationSlot } from '@gild-ui/shared/props/Pagination'
import type { SlotProps, StyleOverride } from '../overrides'

export type {
  PaginationColor,
  PaginationOwnerState,
  PaginationShape,
  PaginationSize,
  PaginationSlot,
  PaginationThemeConfig,
  PaginationVariant,
} from '@gild-ui/shared/props/Pagination'

/**
 * The props of `Pagination`: its own props, the attributes and listeners of the `nav` in Vue's form,
 * and `modelValue` for `v-model` (`page` still works). The web's `onChange` is the `change` emit.
 */
export type PaginationProps = PaginationOwnProps &
  Omit<HTMLAttributes, keyof PaginationOwnProps | 'style' | 'onChange'> & {
    /** The current page (1-based), for `v-model`. It wins over `page`. */
    modelValue?: number
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<PaginationSlot>
  }

/** What a `Pagination` emits on a press: `change` with the target page, as the `onChange` of React, and `update:modelValue` for `v-model`. */
export type PaginationEmits = {
  change: (page: number) => true
  'update:modelValue': (page: number) => true
}

/** The slots of the `Pagination` component: none, its items are its own. */
export type PaginationSlots = Record<never, never>
