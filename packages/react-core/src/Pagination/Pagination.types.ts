import type { HTMLAttributes } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { PaginationOwnProps, PaginationSlot } from '@gild-ui/shared/props/Pagination'

export type {
  PaginationColor,
  PaginationOwnerState,
  PaginationShape,
  PaginationSize,
  PaginationSlot,
  PaginationThemeConfig,
  PaginationVariant,
} from '@gild-ui/shared/props/Pagination'

export interface PaginationProps
  extends Omit<HTMLAttributes<HTMLElement>, 'color' | 'onChange' | 'style'>, PaginationOwnProps {
  /** Fired with the target page (1-based). */
  onChange?: (page: number) => void
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<PaginationSlot>
}
