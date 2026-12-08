import type { ElementType, TableHTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { TableOwnProps } from '@gild-ui/shared/props/Table'

export type {
  TableAlign,
  TableBackgroundToken,
  TableBorderColorToken,
  TableOwnerState,
  TableSize,
  TableSlot,
  TableThemeConfig,
} from '@gild-ui/shared/props/Table'

export interface TableProps
  // `width` / `border` are deprecated presentational <table> attributes that
  // collide with the styled-system Layout/Border props - drop them here.
  extends
    Omit<
      TableHTMLAttributes<HTMLTableElement>,
      'color' | 'cellPadding' | 'align' | 'width' | 'border' | 'style'
    >,
    TableOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  as?: ElementType
}
