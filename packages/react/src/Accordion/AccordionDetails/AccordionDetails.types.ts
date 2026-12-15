import type { ReactNode } from 'react'
import type { StyleOverride } from '#overrides'

export type {
  AccordionDetailsOwnerState,
  AccordionDetailsSlot,
  AccordionDetailsThemeConfig,
} from '@gild-ui/shared/props/AccordionDetails'

export interface AccordionDetailsProps {
  /** What the accordion opens. */
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}
