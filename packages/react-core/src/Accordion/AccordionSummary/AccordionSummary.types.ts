import type { ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type {
  AccordionSummaryOwnProps,
  AccordionSummarySlot,
} from '@gild-ui/shared/props/AccordionSummary'

export type {
  AccordionHeadingLevel,
  AccordionSummaryOwnerState,
  AccordionSummarySlot,
  AccordionSummaryThemeConfig,
} from '@gild-ui/shared/props/AccordionSummary'

export interface AccordionSummaryProps extends AccordionSummaryOwnProps {
  /** What the header says. */
  children?: ReactNode
  /** The icon that turns as it opens. Default: the `expand_more` icon. */
  expandIcon?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<AccordionSummarySlot>
  'data-testid'?: string
}
