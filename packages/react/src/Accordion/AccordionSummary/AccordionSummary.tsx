'use client'

import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  accordionSummaryButtonShouldForwardProp,
  accordionSummaryButtonStyles,
  accordionSummaryContentStyles,
  accordionSummaryHeadingStyles,
  accordionSummaryIconShouldForwardProp,
  accordionSummaryIconStyles,
} from '@gild-ui/shared/styles/AccordionSummary'
import { getRegionId, getSummaryId } from '@gild-ui/shared/styles/Accordion'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { Icon } from '#src/Icon'
import { useAccordion } from '../AccordionContext'
import type { AccordionSummaryProps } from '@gild-ui/react-core/Accordion/AccordionSummary/AccordionSummary.types'

const SummaryHeading = styled('div', {
  name: 'AccordionSummary',
  label: 'AccordionSummary',
})(accordionSummaryHeadingStyles)

const SummaryButton = styled('button', {
  name: 'AccordionSummary',
  slot: 'button',
  label: 'AccordionSummaryButton',
  shouldForwardProp: accordionSummaryButtonShouldForwardProp,
})<{ hasGutters: boolean }>(accordionSummaryButtonStyles)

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
})<{ isExpanded: boolean }>(accordionSummaryIconStyles)

/**
 * @description The header of an `Accordion`: a button in a heading that opens and closes it, with
 * `aria-expanded` and `aria-controls` for its region. Enter and Space press it, as they press any
 * button; in an `AccordionGroup` the arrows, Home and End move between summaries.
 */
export function AccordionSummary({
  children,
  expandIcon,
  headingLevel: headingLevelProp,
  className,
  style,
  slotProps,
  // Only `data-*` and `aria-*` are left: they go to the button, the element the user works.
  ...attributes
}: Readonly<AccordionSummaryProps>) {
  const dp = useDefaultProps('AccordionSummary')
  const headingLevel = headingLevelProp ?? dp.headingLevel ?? 3
  const { baseId, isExpanded, disabled, hasGutters, toggle } = useAccordion('AccordionSummary')
  return (
    <SummaryHeading
      as={`h${headingLevel}`}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <SummaryButton
        {...slotProps?.button}
        {...attributes}
        type="button"
        id={getSummaryId(baseId)}
        aria-expanded={isExpanded}
        aria-controls={getRegionId(baseId)}
        disabled={disabled}
        hasGutters={hasGutters}
        data-accordion-summary=""
        onClick={toggle}
      >
        <SummaryContent {...slotProps?.content}>{children}</SummaryContent>
        <SummaryIcon {...slotProps?.icon} isExpanded={isExpanded} aria-hidden="true">
          {expandIcon ?? <Icon name="expand_more" size="1em" color="inherit" />}
        </SummaryIcon>
      </SummaryButton>
    </SummaryHeading>
  )
}
