import type { MouseEvent, ReactNode } from 'react'
import type { FabMenuItemOmittedProps } from '@gild-ui/shared/props/FabMenuItem'
import type { FabProps } from '../../Fab/Fab.types'

export interface FabMenuItemProps extends Omit<FabProps, FabMenuItemOmittedProps> {
  /** An icon before the label. */
  icon?: ReactNode
  /** What the item says, and does: its name. */
  children: ReactNode
  /** Fired when it is pressed - the menu closes after it. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
}
