import type { ComponentType, ReactNode, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { AccordionOwnProps, AccordionSlot } from '@gild-ui/shared/props/Accordion'
import type { CollapseProps } from '../../Collapse/Collapse.types'

export type {
  AccordionOwnerState,
  AccordionSlot,
  AccordionThemeConfig,
} from '@gild-ui/shared/props/Accordion'

/** What an `Accordion` hands the transition that opens and closes its region. */
export type AccordionTransitionProps = Pick<
  CollapseProps,
  | 'isShown'
  | 'children'
  | 'shouldAppear'
  | 'shouldMountOnEnter'
  | 'shouldUnmountOnExit'
  | 'timeout'
  | 'easing'
>

export interface AccordionProps extends AccordionOwnProps {
  /** An `AccordionSummary`, then what it opens - `AccordionDetails`, `AccordionActions`. */
  children: ReactNode
  /** Fired when the summary is pressed, with the state it asks for. */
  onChange?: (event: SyntheticEvent, isExpanded: boolean) => void
  /** The transition that opens and closes the region. Default: `Collapse`. */
  transition?: ComponentType<AccordionTransitionProps>
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<AccordionSlot>
  'data-testid'?: string
}
