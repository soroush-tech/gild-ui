'use client'

import { accordionDetailsShouldForwardProp } from '@gild-ui/shared/styles/AccordionDetails'
import { BaseView } from '../../base'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { useAccordion } from '../AccordionContext'
import { accordionDetailsStyles, type AccordionDetailsStyleProps } from './AccordionDetails.styles'
import type { AccordionDetailsProps } from '../../../../react/src/Accordion/AccordionDetails/AccordionDetails.types'

const DetailsRoot = styled(BaseView, {
  name: 'AccordionDetails',
  label: 'AccordionDetails',
  shouldForwardProp: accordionDetailsShouldForwardProp,
})<AccordionDetailsStyleProps>(accordionDetailsStyles)

/** What an `Accordion` opens: the padded body of its region. Its props are `@gild-ui/react`'s. */
export function AccordionDetails({
  children,
  className,
  style,
  ...rest
}: Readonly<AccordionDetailsProps>) {
  const { hasGutters } = useAccordion('AccordionDetails')
  return (
    <DetailsRoot hasGutters={hasGutters} {...mergeOverrides({ style, className })} {...rest}>
      {children}
    </DetailsRoot>
  )
}
