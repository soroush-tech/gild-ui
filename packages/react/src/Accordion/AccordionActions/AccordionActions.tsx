'use client'

import { styled } from '@gild-ui/react-core/style/styled'
import {
  accordionActionsShouldForwardProp,
  accordionActionsStyles,
} from '@gild-ui/shared/styles/AccordionActions'
import { useAccordion } from '../AccordionContext'
import type { AccordionActionsProps } from '@gild-ui/react-core/Accordion/AccordionActions/AccordionActions.types'

const ActionsRoot = styled('div', {
  name: 'AccordionActions',
  label: 'AccordionActions',
  shouldForwardProp: accordionActionsShouldForwardProp,
})<{ hasGutters: boolean }>(accordionActionsStyles)

/** @description The foot of an `Accordion` region: its buttons, at the end of a row. */
export function AccordionActions({
  children,
  className,
  style,
  ...rest
}: Readonly<AccordionActionsProps>) {
  const { hasGutters } = useAccordion('AccordionActions')
  return (
    <ActionsRoot hasGutters={hasGutters} style={style} className={className} {...rest}>
      {children}
    </ActionsRoot>
  )
}
