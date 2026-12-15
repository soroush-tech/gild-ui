'use client'

import { BaseText } from '../../base'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { alertTitleStyles } from './AlertTitle.styles'
import type { AlertTitleProps } from '../../../../react/src/Alert/AlertTitle/AlertTitle.types'

// A text on both platforms: on the web a `span` on a line of its own, where `@gild-ui/react` renders a
// `div`, which a phone draws as a view, holding no text of its own.
const AlertTitleRoot = styled(BaseText, { name: 'AlertTitle', label: 'AlertTitle' })(
  alertTitleStyles
)

/**
 * The title of an `Alert`: the first line of its message, in a heavier weight. Its props are
 * `@gild-ui/react`'s.
 */
export function AlertTitle({ children, className, style, ...rest }: Readonly<AlertTitleProps>) {
  return (
    <AlertTitleRoot {...mergeOverrides({ style, className })} {...rest}>
      {children}
    </AlertTitleRoot>
  )
}
