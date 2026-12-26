import type { ElementType, HTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { TableBodyOwnProps } from '@gild-ui/shared/props/TableBody'

export type {
  TableBodyBackgroundToken,
  TableBodyBorderColorToken,
  TableBodyColorToken,
  TableBodyOwnerState,
  TableBodySlot,
  TableBodyThemeConfig,
} from '@gild-ui/shared/props/TableBody'

export interface TableBodyProps
  extends Omit<HTMLAttributes<HTMLTableSectionElement>, 'color' | 'style'>, TableBodyOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  as?: ElementType
}
