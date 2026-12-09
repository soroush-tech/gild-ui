'use client'

import { accordionActionsShouldForwardProp } from '@gild-ui/shared/styles/AccordionActions'
import { BaseView } from '../../base'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { useAccordion } from '../AccordionContext'
import { accordionActionsStyles, type AccordionActionsStyleProps } from './AccordionActions.styles'
import type { AccordionActionsProps } from '../../../../react/src/Accordion/AccordionActions/AccordionActions.types'

const ActionsRoot = styled(BaseView, {
  name: 'AccordionActions',
  label: 'AccordionActions',
  shouldForwardProp: accordionActionsShouldForwardProp,
})<AccordionActionsStyleProps>(accordionActionsStyles)

/** The foot of an `Accordion` region: its buttons, at the end of a row. Its props are `@gild-ui/react`'s. */
export function AccordionActions({
  children,
  className,
  style,
  ...rest
}: Readonly<AccordionActionsProps>) {
  const { hasGutters } = useAccordion('AccordionActions')
  return (
    <ActionsRoot hasGutters={hasGutters} {...mergeOverrides({ style, className })} {...rest}>
      {children}
    </ActionsRoot>
  )
}
