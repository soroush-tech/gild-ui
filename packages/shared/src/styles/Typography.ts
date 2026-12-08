import { createShouldForwardProp, props } from './shouldForwardProp'
import {
  flexbox,
  border,
  position,
  system,
  space,
  layout,
  typography,
} from '@soroush.tech/styled-system'
import type { TypographyAlign, TypographyVariant } from '../props/Typography'
import type { StyleTheme, Theme } from '../theme/themes'

export const typographyShouldForwardProp = createShouldForwardProp([
  ...props,
  'noWrap',
  'gutterBottom',
  'align',
  'textTransform',
])

// color -> theme.text  /  bg -> theme.background  /  opacity -> raw  /  textTransform -> raw
const colorSystem = system({
  color: { property: 'color', scale: 'text' },
  bg: { property: 'backgroundColor', scale: 'background' },
  opacity: { property: 'opacity' },
  textTransform: { property: 'textTransform' },
})

/** The style props of Typography, in the order they are written. */
export const typographySystemProps = [
  space,
  layout,
  colorSystem,
  typography,
  flexbox,
  border,
  position,
]

/** What the styles of Typography read. */
interface TypographyStyleProps {
  variant?: TypographyVariant
  align?: TypographyAlign
  gutterBottom?: boolean
  noWrap?: boolean
  theme: StyleTheme
}

/** The look of a variant: its size, weight, spacing and case from `theme.typography`. */
const typographyVariants = ({ variant = 'body1', theme }: TypographyStyleProps) => {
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

const typographyAlign = ({ align }: TypographyStyleProps) => (align ? { textAlign: align } : {})

const typographyGutter = ({ gutterBottom }: TypographyStyleProps) =>
  gutterBottom ? { marginBottom: '0.5em' } : {}

const typographyNoWrap = ({ noWrap }: TypographyStyleProps) =>
  noWrap ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } : {}

/** The styles of Typography, in the order they are written. */
export const typographyStyles = [
  typographyVariants,
  typographyAlign,
  typographyGutter,
  typographyNoWrap,
] as const
