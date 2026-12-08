import { defineComponent, h, type SlotsType } from 'vue'
import {
  accordionDetailsShouldForwardProp,
  accordionDetailsStyles,
} from '@gild-ui/shared/styles/AccordionDetails'
import { styled } from '../../styled'
import { declare, rootProps } from '../../props'
import { useAccordion } from '../AccordionContext'
import type { AccordionDetailsProps, AccordionDetailsSlots } from './AccordionDetails.types'

const DetailsRoot = styled('div', {
  name: 'AccordionDetails',
  label: 'AccordionDetails',
  shouldForwardProp: accordionDetailsShouldForwardProp,
})(accordionDetailsStyles)

/** @description What an `Accordion` opens: the padded body of its region. */
export const AccordionDetails = defineComponent<
  AccordionDetailsProps,
  Record<never, never>,
  string,
  SlotsType<AccordionDetailsSlots>
>(
  (props, { attrs, slots }) => {
    const accordion = useAccordion('AccordionDetails')
    return () =>
      h(
        DetailsRoot,
        { hasGutters: accordion.value.hasGutters, ...rootProps({ style: props.style }, attrs) },
        slots
      )
  },
  {
    name: 'AccordionDetails',
    inheritAttrs: false,
    props: declare('style'),
    slots: {},
  }
)
