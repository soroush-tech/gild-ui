'use client'

import { styled } from '@gild-ui/react-core/style/styled'
import { alertTitleStyles } from '@gild-ui/shared/styles/AlertTitle'
import type { AlertTitleProps } from '@gild-ui/react-core/Alert/AlertTitle/AlertTitle.types'

const AlertTitleRoot = styled('div', {
  name: 'AlertTitle',
  label: 'AlertTitle',
})(alertTitleStyles)

/** @description The title of an `Alert`: its first line of the message, in a heavier weight. */
export function AlertTitle({ children, className, style, ...rest }: Readonly<AlertTitleProps>) {
  return (
    <AlertTitleRoot style={style} className={className} {...rest}>
      {children}
    </AlertTitleRoot>
  )
}
