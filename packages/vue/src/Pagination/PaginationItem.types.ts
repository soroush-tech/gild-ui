import type { ButtonHTMLAttributes } from 'vue'
import type {
  PaginationItemOwnProps,
  PaginationItemSlot,
} from '@gild-ui/shared/props/PaginationItem'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  PaginationItemColor,
  PaginationItemOwnerState,
  PaginationItemShape,
  PaginationItemSize,
  PaginationItemSlot,
  PaginationItemThemeConfig,
  PaginationItemVariant,
} from '@gild-ui/shared/props/PaginationItem'

/**
 * The props of `PaginationItem`: its own props, and the attributes and listeners of the `button` in
 * Vue's form. The page it shows (the web's `page`) is a slot.
 */
export type PaginationItemProps = PaginationItemOwnProps &
  Omit<ButtonHTMLAttributes, keyof PaginationItemOwnProps | 'style'> & {
    /** The element it renders as: a tag name or a Vue component. Default: `'button'` (`'span'` for an ellipsis). */
    as?: Tag
    /** Overrides the CSS of the item: an entry of `StyleSheet.create`, or a list of them. It wins over the style of the slot it lands on. An ellipsis item draws no `root`, so it lands on `ellipsis`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<PaginationItemSlot>
  }

/** The slots of the `PaginationItem` component: `page`, the content of a page item. */
export interface PaginationItemSlots {
  page?: Slot
}
