import type { Component } from 'vue'
import type { AccordionOwnProps, AccordionSlot } from '@gild-ui/shared/props/Accordion'
import type { CollapseProps } from '../../Collapse/Collapse.types'
import type { SlotProps, StyleOverride } from '../../overrides'
import type { Slot } from '../../props'

export type {
  AccordionOwnerState,
  AccordionSlot,
  AccordionThemeConfig,
} from '@gild-ui/shared/props/Accordion'

/** What an `Accordion` hands the transition that opens and closes its region: the region is its default slot. */
export type AccordionTransitionProps = Pick<
  CollapseProps,
  'isShown' | 'shouldAppear' | 'shouldMountOnEnter' | 'shouldUnmountOnExit' | 'timeout' | 'easing'
>

/**
 * The props of `Accordion`: its own props, the transition, `style` and `slotProps`. The summary and
 * what it opens are the default slot; `class`, `data-*` and `aria-*` attributes go on the root.
 */
export type AccordionProps = AccordionOwnProps & {
  /** The transition that opens and closes the region, a Vue component. Default: `Collapse`. */
  transition?: Component<AccordionTransitionProps>
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<AccordionSlot>
  'data-testid'?: string
}

/** The slots of the `Accordion` component: an `AccordionSummary`, then what it opens. */
export interface AccordionSlots {
  default?: Slot
}

/** What an `Accordion` emits: `change` when its summary is pressed, with the state it asks for, and `update:isExpanded` for `v-model:isExpanded`. */
export type AccordionEmits = {
  change: (event: Event, isExpanded: boolean) => true
  'update:isExpanded': (isExpanded: boolean) => true
}
