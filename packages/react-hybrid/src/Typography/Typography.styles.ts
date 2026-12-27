import type { TypographyAlign, TypographyVariant } from '@gild-ui/shared/props/Typography'
import {
  em,
  type SharedProperties,
  type SharedStyleFunction,
  type StyleTheme,
} from '../engine/styleEngine'

/** What the styles of Typography read. */
export interface TypographyStyleProps {
  variant?: TypographyVariant
  align?: TypographyAlign
  gutterBottom?: boolean
}

type TypographyStyle = SharedStyleFunction<StyleTheme, TypographyStyleProps>

/** The cases a phone draws; any other (`inherit`, `full-width`) is the web's alone. */
type TextCase = Extract<SharedProperties['textTransform'], string>
const TEXT_CASES = new Set<string>(['none', 'capitalize', 'uppercase', 'lowercase'])
const isTextCase = (value: string): value is TextCase => TEXT_CASES.has(value)

/** The look of a variant: its size, weight and case from `theme.typography`. */
const typographyVariant: TypographyStyle = ({ variant = 'body1', theme }) => {
  const { fontSize, fontWeight, textTransform } = theme.typography[variant]
  return {
    ...(fontSize !== undefined && { fontSize: theme.fontSizes[fontSize] }),
    ...(fontWeight && {
      // The theme's weights are the nine steps, typed as any number.
      fontWeight: theme.fontWeights[fontWeight as keyof StyleTheme['fontWeights']],
    }),
    ...(textTransform &&
      (isTextCase(textTransform) ? { textTransform } : { web: { textTransform } })),
  }
}

/** The spacing of a variant's letters, a length in em that a phone reads against the text's own size, as the browser does. */
const typographySpacing: TypographyStyle = ({ variant = 'body1', theme }) => {
  const { letterSpacing } = theme.typography[variant]
  if (!letterSpacing) return null
  const spacing = theme.letterSpacings[letterSpacing as keyof StyleTheme['letterSpacings']]
  return { letterSpacing: spacing }
}

/** The alignment of the text; `inherit` is the web's alone. */
const typographyAlign: TypographyStyle = ({ align }) => {
  if (align === undefined) return null
  return align === 'inherit' ? { web: { textAlign: align } } : { textAlign: align }
}

/** Half the text's size below it, on the web and on a phone. */
const typographyGutter: TypographyStyle = ({ gutterBottom }) =>
  gutterBottom ? { marginBottom: em(0.5) } : null

/** The styles of Typography, in the order they are written. */
export const typographyStyles = [
  typographyVariant,
  typographySpacing,
  typographyAlign,
  typographyGutter,
] as const
