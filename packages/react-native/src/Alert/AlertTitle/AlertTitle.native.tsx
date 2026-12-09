import { useContext } from 'react'
import { get } from '@soroush.tech/styled-system'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../../platform/overrides'
import { styled } from '../../../../react/src/style/styled'
import type { AlertTitleProps } from '../../../../react/src/Alert/AlertTitle/AlertTitle.types'
import { AlertToneContext, type AlertTone } from '../AlertContext'

// The phone's AlertTitle, over the same props as the web's: a platform `Text` on a line of its own, in
// a heavier weight and in the text of the Alert it sits in, which a phone's text does not inherit.

const AlertTitleRoot = styled('span', {
  name: 'AlertTitle',
  label: 'AlertTitle',
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ theme, tone }: { theme: StyleTheme; tone: AlertTone | null }) => ({
  marginBottom: theme.space[0.25],
  fontWeight: get(theme, 'fontWeights.semiBold'),
  ...(tone && { color: tone.color, fontSize: tone.fontSize, lineHeight: tone.lineHeight }),
}))

/** @description The title of an `Alert`: its first line of the message, in a heavier weight. */
export function AlertTitle({ children, className, style, ...rest }: Readonly<AlertTitleProps>) {
  const tone = useContext(AlertToneContext)
  return (
    <AlertTitleRoot tone={tone} {...rest} {...mergeOverrides({ style, className })}>
      {children}
    </AlertTitleRoot>
  )
}
