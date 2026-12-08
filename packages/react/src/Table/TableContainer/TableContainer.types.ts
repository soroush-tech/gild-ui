import type { ElementType } from 'react'
import type { ViewProps } from '../../View'

export type {
  TableContainerOwnerState,
  TableContainerSlot,
  TableContainerThemeConfig,
} from '@gild-ui/shared/props/TableContainer'

export interface TableContainerProps extends ViewProps {
  as?: ElementType
}
