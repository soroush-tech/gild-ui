import { transition, transitions } from '@umber-style/motion'
import { alpha } from '@umber-style/core'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { border, space, layout, typography } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type { PressableColor, PressableFeedback } from '../props/Pressable'
import type { StyleTheme } from '../theme/themes'

export const pressableShouldForwardProp = createShouldForwardProp([
  ...props,
  'feedback',
  'activeOpacity',
  'isDisabled',
])

/**
 * What the styles of the root read: the resolved values the component hands it. `isDisabled` is
 * separate from the `disabled` attribute, which only a native button accepts.
 */
export interface PressableStyleProps {
  theme: StyleTheme
  feedback: PressableFeedback
  color: PressableColor
  activeOpacity: number
  isDisabled: boolean
}

// Strips every native affordance so the element contributes semantics and nothing
// else - no padding, margin, border, background, or font of its own - and whatever
// it wraps lays out exactly as it would unwrapped. Spacing is opt-in through the
// space/layout/border props, which run last and therefore win.
const baseStyles = {
  appearance: 'none' as const,
  margin: 0,
  padding: 0,
  border: 'none',
  borderRadius: 0,
  backgroundColor: 'transparent',
  color: 'inherit',
  font: 'inherit',
  textAlign: 'inherit' as const,
  // No-op for <button>; strips the default underline when rendered as <a> via href.
  textDecoration: 'none',
  outline: 'none',
  cursor: 'pointer',
  display: 'inline-flex',
  // A native button's text can't be selected by dragging or double-clicking, but
  // a shimmed div's can - this keeps every rendered element pressing like a
  // control rather than reading like a paragraph.
  userSelect: 'none' as const,
  ...transitions([
    transition({ property: 'background-color', duration: 150, easing: 'ease' }),
    transition({ property: 'opacity', duration: 150, easing: 'ease' }),
  ]),
  // Two selectors because `:disabled` never matches a non-form element - the
  // shimmed elements carry `aria-disabled` instead.
  '&:disabled, &[aria-disabled="true"]': {
    cursor: 'not-allowed',
  },
}

// Press-only, matching the Touchable family it mirrors: feedback appears while the
// control is held and nothing shows on hover, leaving hover styling to the consumer.
// Gated on the prop rather than `:not(:disabled)`, which a shimmed element defeats.
const feedbackStyles = ({
  theme,
  feedback,
  color,
  activeOpacity,
  isDisabled,
}: PressableStyleProps) => {
  if (isDisabled || feedback === 'none') {
    return {}
  }
  if (feedback === 'opacity') {
    return { '&:active': { opacity: activeOpacity } }
  }
  return { '&:active': { backgroundColor: alpha(theme.palette[color].main, 0.125) } }
}

// Keyboard-only focus ring in the brand primary color. `outline: none` stays the
// resting base (above), so pointer clicks show no ring.
const focusVisibleStyles = ({ theme }: { theme: StyleTheme }) => ({
  '&:focus-visible': {
    outline: `2px solid ${theme.palette[themeDefault(theme, 'color', 'primary')].main}`,
    outlineOffset: '2px',
  },
})

/** The styles of the root, in the order they are written. */
export const pressableStyles = [baseStyles, feedbackStyles, focusVisibleStyles] as const

/**
 * The style props of the root. Styled-system parsers run after theme styleOverrides/variants, so
 * per-instance props (m, p, width, ...) always beat the theme.
 */
export const pressableSystemProps = [space, layout, typography, border]
