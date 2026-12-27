'use client'

import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { View } from '../View'
import { backdropStyles } from './Backdrop.styles'
import type { BackdropProps } from '@gild-ui/react-core/Backdrop/Backdrop.types'

const BackdropRoot = styled(View, { name: 'Backdrop', label: 'Backdrop' })(backdropStyles)

/**
 * The dimmed layer behind a modal's content, in the theme's `backdrop` background by default. It is
 * decorative (`aria-hidden`); `onClick` is called on a press, which on a phone is its own. Its props are
 * `@gild-ui/react`'s, the props of `View`.
 */
export function Backdrop({ style, className, ...rest }: Readonly<BackdropProps>) {
  return (
    <BackdropRoot bg="backdrop" aria-hidden {...rest} {...mergeOverrides({ style, className })} />
  )
}
