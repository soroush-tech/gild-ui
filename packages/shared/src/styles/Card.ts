import { themeDefault } from '@gild-ui/core/theme'
import type { CardOwnerState, CardVariant } from '../props/Card'
import type { CSSObject, StyleTheme, Theme } from '../theme/themes'

/** The variant of a Card: the one given, else the theme's `defaultProps`, else `theme.defaults.cardVariant`, else `'paper'`. */
export const resolveCardVariant = (
  theme: Pick<Theme, 'defaults'>,
  variant: CardVariant | undefined,
  defaults: Pick<CardOwnerState, 'variant'>
): CardVariant => variant ?? defaults.variant ?? themeDefault(theme, 'cardVariant', 'paper')

/** The built-in props of the title, under the theme's and the instance's `titleProps`. */
export const CARD_TITLE_PROPS = {
  variant: 'overline',
  color: 'primary',
  fontFamily: 'mono',
  mb: 1,
} as const

/** The built-in props of the caption, under the theme's and the instance's `captionProps`. */
export const CARD_CAPTION_PROPS = { variant: 'caption', color: 'secondary', mb: 5 } as const

// Per-variant CSS that styled-system props can't express. Raw theme function so
// theme tokens resolve directly and the styling is gated on `variant`.
/** What a variant adds to the surface: the brackets of `bracketBox`, the hover of `interactive`. */
export const cardVariantStyles = ({
  theme,
  variant,
}: {
  theme?: StyleTheme
  variant?: CardVariant
}): CSSObject => {
  // bracketBox: square top-left / bottom-right corners with bracket pseudo-elements.
  if (variant === 'bracketBox') {
    const corner = `2px solid ${theme?.border.primary}`
    const size = theme?.space[1]
    return {
      position: 'relative',
      borderTopLeftRadius: 0,
      borderBottomRightRadius: 0,
      '&::before, &::after': { content: '""', position: 'absolute', width: size, height: size },
      '&::before': { top: 0, left: 0, borderTop: corner, borderLeft: corner },
      '&::after': { bottom: 0, right: 0, borderBottom: corner, borderRight: corner },
    }
  }
  // interactive: hover fills the surface with the secondary background.
  if (variant === 'interactive') {
    return {
      '&:hover': { backgroundColor: theme?.background.secondary },
    }
  }
  return {}
}
