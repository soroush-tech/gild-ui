'use client'

import type { ReactNode } from 'react'
import { styled } from '../../style/styled'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import type { StyleOverride } from '#overrides'
import { useAccordion } from '../AccordionContext'

export interface AccordionActionsProps {
  /** The buttons at the foot of the region. */
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}

const ActionsRoot = styled('div', {
  name: 'AccordionActions',
  label: 'AccordionActions',
  shouldForwardProp: createShouldForwardProp(['hasGutters']),
})<{ hasGutters: boolean }>(({ theme, hasGutters }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: theme.space[1],
  padding: `${theme.space[1]} ${hasGutters ? theme.space[2] : '0'}`,
}))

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
