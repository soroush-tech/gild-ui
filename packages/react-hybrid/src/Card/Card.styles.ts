import type { CardVariant } from '@gild-ui/shared/props/Card'
import type { SharedStyleFunction, StyleTheme } from '../engine/styleEngine'
import { onState } from '../style/states'

/** What the styles of the surface read. */
export interface CardStyleProps {
  variant?: CardVariant
}

/**
 * What a variant adds to the surface: `bracketBox` square top-left and bottom-right corners, and the
 * place of its brackets; `interactive` the secondary background under the pointer (a phone, which has
 * none, draws it as `paper`).
 */
export const cardVariantStyles: SharedStyleFunction<StyleTheme, CardStyleProps> = ({
  theme,
  variant,
}) => {
  if (variant === 'bracketBox')
    return { position: 'relative', borderTopLeftRadius: 0, borderBottomRightRadius: 0 }
  if (variant === 'interactive')
    return onState('hovered', { backgroundColor: theme.background.secondary })
  return null
}

/** What the styles of a bracket read: the corner it sits on. */
export interface CardBracketStyleProps {
  corner: 'start' | 'end'
}

/**
 * A bracket of `bracketBox`: two sides of a square of `space[1]`, two pixels of `border.primary`, on the
 * top-left or the bottom-right corner (the physical sides, on both platforms), over the content and out
 * of the pointer's way.
 */
export const cardBracketStyles: SharedStyleFunction<StyleTheme, CardBracketStyleProps> = ({
  theme,
  corner,
}) => ({
  position: 'absolute',
  width: theme.space[1],
  height: theme.space[1],
  borderStyle: 'solid',
  borderColor: theme.border.primary,
  borderWidth: 0,
  pointerEvents: 'none',
  ...(corner === 'start'
    ? { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2 }
    : { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2 }),
})
