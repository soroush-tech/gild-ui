'use client'

import type { ReactNode } from 'react'
import { styled } from '../../style/styled'
import type { StyleOverride } from '#overrides'
import { get } from '@soroush.tech/styled-system'

export interface AlertTitleProps {
  /** The title. */
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}

const AlertTitleRoot = styled('div', {
  name: 'AlertTitle',
  label: 'AlertTitle',
})(({ theme }) => ({
  marginBottom: theme.space[0.25],
  fontWeight: get(theme, 'fontWeights.semiBold'),
}))

/** @description The title of an `Alert`: its first line of the message, in a heavier weight. */
export function AlertTitle({ children, className, style, ...rest }: Readonly<AlertTitleProps>) {
  return (
    <AlertTitleRoot style={style} className={className} {...rest}>
      {children}
    </AlertTitleRoot>
  )
}
