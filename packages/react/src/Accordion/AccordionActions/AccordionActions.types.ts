import type { ReactNode } from 'react'
import type { StyleOverride } from '#overrides'

export type {
  AccordionActionsOwnerState,
  AccordionActionsSlot,
  AccordionActionsThemeConfig,
} from '@gild-ui/shared/props/AccordionActions'

export interface AccordionActionsProps {
  /** The buttons at the foot of the region. */
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}
