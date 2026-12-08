import type { ElementType, HTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { TableHeadOwnProps } from '@gild-ui/shared/props/TableHead'

export type {
  TableHeadBackgroundToken,
  TableHeadBorderColorToken,
  TableHeadColorToken,
  TableHeadOwnerState,
  TableHeadSlot,
  TableHeadThemeConfig,
} from '@gild-ui/shared/props/TableHead'

export interface TableHeadProps
  extends Omit<HTMLAttributes<HTMLTableSectionElement>, 'color' | 'style'>, TableHeadOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  as?: ElementType
}
