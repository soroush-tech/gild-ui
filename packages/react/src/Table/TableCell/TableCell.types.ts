import type { ElementType, ThHTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { TableCellOwnProps } from '@gild-ui/shared/props/TableCell'

export type {
  TableCellAlign,
  TableCellBackgroundToken,
  TableCellBorderColorToken,
  TableCellColorToken,
  TableCellOwnerState,
  TableCellSlot,
  TableCellSortDirection,
  TableCellThemeConfig,
  TableCellVariant,
} from '@gild-ui/shared/props/TableCell'

export interface TableCellProps
  extends
    Omit<ThHTMLAttributes<HTMLTableCellElement>, 'color' | 'align' | 'style'>,
    TableCellOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  as?: ElementType
}
