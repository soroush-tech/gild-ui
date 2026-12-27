import type { ButtonHTMLAttributes, ElementType, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type {
  PaginationItemOwnProps,
  PaginationItemSlot,
} from '@gild-ui/shared/props/PaginationItem'

export type {
  PaginationItemColor,
  PaginationItemOwnerState,
  PaginationItemShape,
  PaginationItemSize,
  PaginationItemSlot,
  PaginationItemThemeConfig,
  PaginationItemVariant,
} from '@gild-ui/shared/props/PaginationItem'

export interface PaginationItemProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'type' | 'style'>,
    PaginationItemOwnProps {
  /** The page number/content for `type="page"`. */
  page?: ReactNode
  as?: ElementType
  /** Overrides the CSS of the item: an entry of `StyleSheet.create`, or a list of them. It wins over the style of the slot it lands on. An ellipsis item draws no `root`, so it lands on `ellipsis`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<PaginationItemSlot>
}
