import type { ReactNode } from 'react'
import type { StyleOverride } from '#overrides'
import type { AccordionGroupOwnProps } from '@gild-ui/shared/props/AccordionGroup'

export type {
  AccordionGroupVariant,
  AccordionGroupOwnerState,
  AccordionGroupSlot,
  AccordionGroupThemeConfig,
} from '@gild-ui/shared/props/AccordionGroup'

export interface AccordionGroupProps extends AccordionGroupOwnProps {
  /** The accordions. */
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}
