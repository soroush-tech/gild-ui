import { defineComponent, h, type SlotsType } from 'vue'
import {
  accordionActionsShouldForwardProp,
  accordionActionsStyles,
} from '@gild-ui/shared/styles/AccordionActions'
import { styled } from '../../styled'
import { declare, rootProps } from '../../props'
import { useAccordion } from '../AccordionContext'
import type { AccordionActionsProps, AccordionActionsSlots } from './AccordionActions.types'

const ActionsRoot = styled('div', {
  name: 'AccordionActions',
  label: 'AccordionActions',
  shouldForwardProp: accordionActionsShouldForwardProp,
})(accordionActionsStyles)

/** @description The foot of an `Accordion` region: its buttons, at the end of a row. */
export const AccordionActions = defineComponent<
  AccordionActionsProps,
  Record<never, never>,
  string,
  SlotsType<AccordionActionsSlots>
>(
  (props, { attrs, slots }) => {
    const accordion = useAccordion('AccordionActions')
    return () =>
      h(
        ActionsRoot,
        { hasGutters: accordion.value.hasGutters, ...rootProps({ style: props.style }, attrs) },
        slots
      )
  },
  {
    name: 'AccordionActions',
    inheritAttrs: false,
    props: declare('style'),
    slots: {},
  }
)
