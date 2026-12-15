import { defineComponent, h, type SlotsType } from 'vue'
import {
  accordionSummaryButtonShouldForwardProp,
  accordionSummaryButtonStyles,
  accordionSummaryContentStyles,
  accordionSummaryHeadingStyles,
  accordionSummaryIconShouldForwardProp,
  accordionSummaryIconStyles,
} from '@gild-ui/shared/styles/AccordionSummary'
import { getRegionId, getSummaryId } from '@gild-ui/shared/styles/Accordion'
import { styled } from '../../styled'
import { declare } from '../../props'
import { mergeOverrides } from '../../overrides'
import { useDefaultProps } from '../../useDefaultProps'
import { Icon } from '../../Icon'
import { useAccordion } from '../AccordionContext'
import type { AccordionSummaryProps, AccordionSummarySlots } from './AccordionSummary.types'

const SummaryHeading = styled('div', {
  name: 'AccordionSummary',
  label: 'AccordionSummary',
})(accordionSummaryHeadingStyles)

const SummaryButton = styled('button', {
  name: 'AccordionSummary',
  slot: 'button',
  label: 'AccordionSummaryButton',
  shouldForwardProp: accordionSummaryButtonShouldForwardProp,
})(accordionSummaryButtonStyles)

const SummaryContent = styled('span', {
  name: 'AccordionSummary',
  slot: 'content',
  label: 'AccordionSummaryContent',
})(accordionSummaryContentStyles)

const SummaryIcon = styled('span', {
  name: 'AccordionSummary',
  slot: 'icon',
  label: 'AccordionSummaryIcon',
  shouldForwardProp: accordionSummaryIconShouldForwardProp,
})(accordionSummaryIconStyles)

/**
 * @description The header of an `Accordion`: a button in a heading that opens and closes it, with
 * `aria-expanded` and `aria-controls` for its region. Enter and Space press it, as they press any
 * button; in an `AccordionGroup` the arrows, Home and End move between summaries.
 */
export const AccordionSummary = defineComponent<
  AccordionSummaryProps,
  Record<never, never>,
  string,
  SlotsType<AccordionSummarySlots>
>(
  (props, { attrs, slots }) => {
    const defaults = useDefaultProps('AccordionSummary')
    const accordion = useAccordion('AccordionSummary')
    return () => {
      const { slotProps, style } = props
      const headingLevel = props.headingLevel ?? defaults.value.headingLevel ?? 3
      const { baseId, isExpanded, disabled, hasGutters, toggle } = accordion.value
      // The class is the heading's; `data-*`, `aria-*` and the listeners go to the button, the
      // element the user works.
      const { class: className, ...attributes }: Readonly<Record<string, unknown>> = attrs
      return h(
        SummaryHeading,
        {
          as: `h${headingLevel}`,
          ...mergeOverrides(slotProps?.root, { style, class: className }),
        },
        () =>
          h(
            SummaryButton,
            {
              ...mergeOverrides(slotProps?.button),
              ...attributes,
              type: 'button',
              id: getSummaryId(baseId),
              'aria-expanded': isExpanded,
              'aria-controls': getRegionId(baseId),
              disabled,
              hasGutters,
              'data-accordion-summary': '',
              onClick: toggle,
            },
            () => [
              h(SummaryContent, mergeOverrides(slotProps?.content), () => slots.default?.()),
              h(
                SummaryIcon,
                { ...mergeOverrides(slotProps?.icon), isExpanded, 'aria-hidden': 'true' },
                () =>
                  slots.expandIcon
                    ? slots.expandIcon()
                    : h(Icon, { name: 'expand_more', size: '1em', color: 'inherit' })
              ),
            ]
          )
      )
    }
  },
  {
    name: 'AccordionSummary',
    inheritAttrs: false,
    props: declare('headingLevel', 'slotProps', 'style'),
    slots: {},
  }
)
