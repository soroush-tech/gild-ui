'use client'

import type { ElementType } from 'react'
import {
  typographyShouldForwardProp,
  typographySystemProps,
} from '@gild-ui/shared/styles/Typography'
import { BaseText } from '../base'
import { useTheme } from '../engine/styleEngine'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { typographyStyles } from './Typography.styles'
import type { TypographyProps } from '@gild-ui/react-core/Typography/Typography.types'

const TypographyRoot = styled(BaseText, {
  name: 'Typography',
  label: 'Typography',
  shouldForwardProp: typographyShouldForwardProp,
  systemProps: systemParsers(typographySystemProps),
})<TypographyProps>(...typographyStyles)

/**
 * A text in one of the theme's variants (`h1` ... `caption`), rendered as the variant's tag on the web
 * (or `as`) and as the platform's text on a phone; `noWrap` keeps it on one line, ending in an ellipsis.
 * Its props are `@gild-ui/react`'s.
 */
export function Typography({
  variant = 'body1',
  as,
  noWrap,
  style,
  className,
  ...rest
}: Readonly<TypographyProps>) {
  const theme = useTheme()
  // The theme holds a tag name; `as` takes any element type.
  const element = as ?? (theme.typography[variant].element as ElementType)
  return (
    <TypographyRoot
      as={element}
      variant={variant}
      lines={noWrap ? 1 : undefined}
      {...mergeOverrides({ style, className })}
      {...rest}
    />
  )
}
