import { type ElementType } from 'react'
import { useTheme } from '../styleEngine'
import { styled } from '../style/styled'
import { mergeOverrides } from '#overrides'
import { type StyleTheme, type Theme } from '../theme/themes'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import {
  flexbox,
  border,
  position,
  system,
  space,
  layout,
  typography,
} from '@soroush.tech/styled-system'
import type { TypographyProps } from './Typography.types'

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'noWrap',
  'gutterBottom',
  'align',
  'textTransform',
])

// color → theme.text  /  bg → theme.background  /  opacity → raw  /  textTransform → raw
const colorSystem = system({
  color: { property: 'color', scale: 'text' },
  bg: { property: 'backgroundColor', scale: 'background' },
  opacity: { property: 'opacity' },
  textTransform: { property: 'textTransform' },
})

const typographyVariants = ({
  variant = 'body1',
  theme,
}: TypographyProps & { theme: StyleTheme }) => {
  const { fontSize, fontWeight, letterSpacing, textTransform } = theme.typography[variant]
  return {
    ...(fontSize !== undefined && { fontSize: theme.fontSizes[fontSize] }),
    ...(fontWeight && { fontWeight: theme.fontWeights[fontWeight as keyof Theme['fontWeights']] }),
    ...(letterSpacing && {
      letterSpacing: theme.letterSpacings[letterSpacing as keyof Theme['letterSpacings']],
    }),
    ...(textTransform && { textTransform }),
  }
}

const TypographyBase = styled('p', {
  name: 'Typography',
  label: 'Typography',
  shouldForwardProp,
  systemProps: [space, layout, colorSystem, typography, flexbox, border, position],
})<TypographyProps>(
  typographyVariants,
  ({ align }: TypographyProps) => (align ? { textAlign: align } : {}),
  ({ gutterBottom }: TypographyProps) => (gutterBottom ? { marginBottom: '0.5em' } : {}),
  ({ noWrap }: TypographyProps) =>
    noWrap ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } : {}
)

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
