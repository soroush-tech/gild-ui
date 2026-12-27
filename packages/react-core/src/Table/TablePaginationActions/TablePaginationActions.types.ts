import type { HTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { TablePaginationActionsOwnProps } from '@gild-ui/shared/props/TablePaginationActions'

export type {
  TablePaginationActionType,
  TablePaginationActionsOwnerState,
  TablePaginationActionsSlot,
  TablePaginationActionsThemeConfig,
} from '@gild-ui/shared/props/TablePaginationActions'

export interface TablePaginationActionsProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'style'>, TablePaginationActionsOwnProps {
  /** Fired with the target zero-based page. */
  onPageChange: (page: number) => void
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
}
