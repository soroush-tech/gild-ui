import { type ElementType } from 'react'
import { useTheme } from '../styleEngine'
import { styled } from '../style/styled'
import { mergeOverrides } from '#overrides'
import {
  typographyShouldForwardProp,
  typographyStyles,
  typographySystemProps,
} from '@gild-ui/shared/styles/Typography'
import type { TypographyProps } from './Typography.types'

const TypographyBase = styled('p', {
  name: 'Typography',
  label: 'Typography',
  shouldForwardProp: typographyShouldForwardProp,
  systemProps: typographySystemProps,
})<TypographyProps>(...typographyStyles)

export function Typography({
  variant = 'body1',
  as,
  style,
  className,
  ...rest
}: Readonly<TypographyProps>) {
  const theme = useTheme()
  // The theme holds a tag name; `as` takes any element type.
  const element = as ?? (theme.typography[variant].element as ElementType)
  return (
    <TypographyBase
      as={element}
      variant={variant}
      // Merged, not passed as they are: `@gild-ui/react-native` shares this source, and its `#overrides`
      // types the record as an open one, which an element typed over the web engine takes.
      {...mergeOverrides({ style, className })}
      {...rest}
    />
  )
}
