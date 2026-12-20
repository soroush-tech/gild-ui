'use client'

import type { ComponentType } from 'react'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { getRegionId, getSummaryId } from '@gild-ui/shared/styles/Accordion'
import {
  accordionSummaryButtonShouldForwardProp,
  accordionSummaryIconShouldForwardProp,
} from '@gild-ui/shared/styles/AccordionSummary'
import { BaseHeading, BaseInline, BasePressable } from '../../base'
import { useTheme } from '../../engine/styleEngine'
import { useDefaultProps } from '../../hooks/useDefaultProps'
import { Icon } from '../../Icon'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { useAccordion } from '../AccordionContext'
import {
  accordionSummaryButtonStyles,
  accordionSummaryContentStyles,
  accordionSummaryHeadingStyles,
  accordionSummaryIconStyles,
  type AccordionSummaryButtonStyleProps,
  type AccordionSummaryIconStyleProps,
} from './AccordionSummary.styles'
import type { AccordionSummaryProps } from '../../../../react/src/Accordion/AccordionSummary/AccordionSummary.types'

type Props = Record<string, unknown>

// The heading of its level that holds the button: the web's `h3` (or the tag of `headingLevel`), a view
// with the role of a heading on a phone, whose heading tag is a text, which cannot hold the button.
const SummaryHeading = styled(BaseHeading, { name: 'AccordionSummary', label: 'AccordionSummary' })(
  accordionSummaryHeadingStyles
) as unknown as ComponentType<Props>

const SummaryButton = styled(BasePressable, {
  name: 'AccordionSummary',
  slot: 'button',
  label: 'AccordionSummaryButton',
  shouldForwardProp: accordionSummaryButtonShouldForwardProp,
})<AccordionSummaryButtonStyleProps>(
  ...accordionSummaryButtonStyles
) as unknown as ComponentType<Props>

const SummaryContent = styled(BaseInline, {
  name: 'AccordionSummary',
  slot: 'content',
  label: 'AccordionSummaryContent',
})(accordionSummaryContentStyles) as unknown as ComponentType<Props>

const SummaryIcon = styled(BaseInline, {
  name: 'AccordionSummary',
  slot: 'icon',
  label: 'AccordionSummaryIcon',
  shouldForwardProp: accordionSummaryIconShouldForwardProp,
})<AccordionSummaryIconStyleProps>(accordionSummaryIconStyles) as unknown as ComponentType<Props>

/**
 * The header of an `Accordion`: a button in a heading that opens and closes it, with `aria-expanded` and
 * `aria-controls` for its region. Enter and Space press it on the web, as they press any button; in an
 * `AccordionGroup` the arrows, Home and End move between summaries there. Its props are
 * `@gild-ui/react`'s.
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
  const theme = useTheme()
  const dp = useDefaultProps('AccordionSummary')
  const headingLevel = headingLevelProp ?? dp.headingLevel ?? 3
  const { baseId, isExpanded, disabled, hasGutters, toggle } = useAccordion('AccordionSummary')
  return (
    <SummaryHeading
      aria-level={headingLevel}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <SummaryButton
        {...mergeOverrides(slotProps?.button)}
        {...attributes}
        id={getSummaryId(baseId)}
        aria-expanded={isExpanded}
        aria-controls={getRegionId(baseId)}
        disabled={disabled}
        hasGutters={hasGutters}
        data-accordion-summary=""
        onClick={toggle}
      >
        <SummaryContent {...mergeOverrides(slotProps?.content)}>{children}</SummaryContent>
        <SummaryIcon {...mergeOverrides(slotProps?.icon)} isExpanded={isExpanded} aria-hidden>
          {expandIcon ?? (
            <Icon name="expand_more" size={lengthInPoints(theme.fontSizes[2])} color="inherit" />
          )}
        </SummaryIcon>
      </SummaryButton>
    </SummaryHeading>
  )
}
