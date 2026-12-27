import type { ElementType, HTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { TableFooterOwnProps } from '@gild-ui/shared/props/TableFooter'

export type {
  TableFooterBackgroundToken,
  TableFooterBorderColorToken,
  TableFooterColorToken,
  TableFooterOwnerState,
  TableFooterSlot,
  TableFooterThemeConfig,
} from '@gild-ui/shared/props/TableFooter'

export interface TableFooterProps
  extends Omit<HTMLAttributes<HTMLTableSectionElement>, 'color' | 'style'>, TableFooterOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  as?: ElementType
}
