'use client'

import { styled } from '@gild-ui/react-core/style/styled'
import {
  accordionDetailsShouldForwardProp,
  accordionDetailsStyles,
} from '@gild-ui/shared/styles/AccordionDetails'
import { useAccordion } from '../AccordionContext'
import type { AccordionDetailsProps } from '@gild-ui/react-core/Accordion/AccordionDetails/AccordionDetails.types'

const DetailsRoot = styled('div', {
  name: 'AccordionDetails',
  label: 'AccordionDetails',
  shouldForwardProp: accordionDetailsShouldForwardProp,
})<{ hasGutters: boolean }>(accordionDetailsStyles)

/** @description What an `Accordion` opens: the padded body of its region. */
export function AccordionDetails({
  children,
  className,
  style,
  ...rest
}: Readonly<AccordionDetailsProps>) {
  const { hasGutters } = useAccordion('AccordionDetails')
  return (
    <DetailsRoot hasGutters={hasGutters} style={style} className={className} {...rest}>
      {children}
    </DetailsRoot>
  )
}
