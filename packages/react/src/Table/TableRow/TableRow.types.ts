import type { ElementType, HTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { TableRowOwnProps } from '@gild-ui/shared/props/TableRow'

export type {
  TableRowBackgroundToken,
  TableRowBorderColorToken,
  TableRowColor,
  TableRowOwnerState,
  TableRowSlot,
  TableRowThemeConfig,
} from '@gild-ui/shared/props/TableRow'

export interface TableRowProps
  extends Omit<HTMLAttributes<HTMLTableRowElement>, 'color' | 'style'>, TableRowOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  as?: ElementType
}
