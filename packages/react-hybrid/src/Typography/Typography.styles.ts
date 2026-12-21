import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import type { TypographyAlign, TypographyVariant } from '@gild-ui/shared/props/Typography'
import {
  multiply,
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

/**
 * The spacing of a variant's letters: in em on the web, and on a phone, which has no em, in points (the
 * phone's theme holds them so, `toPhoneTheme`).
 */
const typographySpacing: TypographyStyle = ({ variant = 'body1', theme }) => {
  const { letterSpacing } = theme.typography[variant]
  if (!letterSpacing) return null
  const spacing = theme.letterSpacings[letterSpacing as keyof StyleTheme['letterSpacings']]
  return { web: { letterSpacing: spacing }, native: { letterSpacing: lengthInPoints(spacing) } }
}

/** The alignment of the text; `inherit` is the web's alone. */
const typographyAlign: TypographyStyle = ({ align }) => {
  if (align === undefined) return null
  return align === 'inherit' ? { web: { textAlign: align } } : { textAlign: align }
}

/**
 * Half the text's size below it: `0.5em` on the web, and on a phone, which has no `em`, half the size of
 * the variant (of `body1` for a variant with no size of its own).
 */
const typographyGutter: TypographyStyle = ({ gutterBottom, variant = 'body1', theme }) => {
  if (!gutterBottom) return null
  const fontSize = theme.typography[variant].fontSize ?? theme.typography.body1.fontSize ?? 0
  return {
    web: { marginBottom: '0.5em' },
    native: { marginBottom: multiply(theme.fontSizes[fontSize], 0.5) },
  }
}

/** The styles of Typography, in the order they are written. */
export const typographyStyles = [
  typographyVariant,
  typographySpacing,
  typographyAlign,
  typographyGutter,
] as const
