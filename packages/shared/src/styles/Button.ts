import { transition, transitions } from '@umber-style/motion'
import { alpha } from '@umber-style/core'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { border, space, layout, typography } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type { ButtonColor, ButtonShape, ButtonSize, ButtonVariant } from '../props/Button'
import type { StyleTheme } from '../theme/themes'

export const buttonShouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'size',
  'shape',
  'fullWidth',
  'loading',
  'loadingPosition',
  'startIcon',
  'endIcon',
  'loadingIndicator',
])

// --- The parts ----------------------------------------------------------------

/** The label: hidden while a centred loading indicator shows. */
export const buttonLabelStyles = ({ invisible }: { invisible?: boolean }) => ({
  display: 'inherit',
  alignItems: 'inherit',
  justifyContent: 'inherit',
  // opacity: 0 keeps text in the accessibility tree (unlike visibility: hidden),
  // so the button retains its accessible name while loading.
  ...(invisible && { opacity: 0 }),
})

/** The loading indicator in the centre, over the label. */
export const buttonLoaderStyles = {
  position: 'absolute',
  left: '50%',
  top: '50%',
  transform: 'translate(-50%, -50%)',
  display: 'flex',
  alignItems: 'center',
} as const

/** An icon before or after the label. */
export const buttonIconStyles = {
  display: 'inline-flex',
  alignItems: 'center',
  fontSize: 'inherit',
  lineHeight: 'inherit',
  flexShrink: 0,
} as const

// --- The root -----------------------------------------------------------------

/** What the styles of the root read: its resolved props. */
interface ButtonStyleProps {
  variant?: ButtonVariant
  color?: ButtonColor
  size: ButtonSize
  shape?: ButtonShape
  fullWidth?: boolean
  theme: StyleTheme
}

// Truly static - no theme access needed; textTransform is invariant for all buttons
const baseStyles = {
  appearance: 'none' as const,
  outline: 'none',
  cursor: 'pointer',
  position: 'relative' as const,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'inherit',
  textTransform: 'uppercase' as const,
  // No-op for <button>; strips the default underline when rendered as <a> via href.
  textDecoration: 'none',
  lineHeight: 1,
  ...transitions(
    ['background-color', 'color', 'border-color', 'opacity'].map((property) =>
      transition({ property, duration: 150, easing: 'ease' })
    )
  ),
  '&:disabled': {
    cursor: 'not-allowed',
    opacity: 0.5,
  },
}

const sizeVariants = ({ theme, size }: ButtonStyleProps) => {
  const s = theme.sizes[size]
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
  }
}

const variantStyles = ({
  variant = 'contained',
  theme,
  color = themeDefault(theme, 'color', 'primary'),
}: ButtonStyleProps) => {
  const { main, dark, contrastText } = theme.palette[color]

  if (variant === 'contained') {
    return {
      backgroundColor: main,
      color: contrastText,
      // Transparent border keeps contained the same size as outlined (border-box accounts for it)
      border: `${theme.borderWidths.thin} solid transparent`,
      '&:hover:not(:disabled)': { backgroundColor: dark },
      '&:active:not(:disabled)': { backgroundColor: dark },
    }
  }

  const hoverBg = alpha(main, 0.08)
  const activeBg = alpha(main, 0.125)
  const borderColor = variant === 'outlined' ? main : 'transparent'
  return {
    backgroundColor: 'transparent',
    color: main,
    border: `${theme.borderWidths.thin} solid ${borderColor}`,
    '&:hover:not(:disabled)': { backgroundColor: hoverBg },
    '&:active:not(:disabled)': { backgroundColor: activeBg },
  }
}

// square -> 0  /  rounded -> themeDefault(theme, 'borderRadius', 'md')  /  pill -> 9999px
const shapeVariants = ({ shape = 'square', theme }: ButtonStyleProps) => {
  if (shape === 'pill') {
    return { borderRadius: '9999px' }
  }
  if (shape === 'rounded') {
    return { borderRadius: theme.radii[themeDefault(theme, 'borderRadius', 'md')] }
  }
  return { borderRadius: 0 }
}

const fullWidthStyles = ({ fullWidth }: ButtonStyleProps) => (fullWidth ? { width: '100%' } : {})

// Keyboard-only focus ring in the brand primary color. `outline: none` stays the
// resting base (above), so pointer clicks show no ring.
const focusVisibleStyles = ({ theme }: ButtonStyleProps) => ({
  '&:focus-visible': {
    outline: `2px solid ${theme.palette[themeDefault(theme, 'color', 'primary')].main}`,
    outlineOffset: '2px',
  },
})

/** The styles of the root, in the order they are written. */
export const buttonStyles = [
  baseStyles,
  sizeVariants,
  variantStyles,
  shapeVariants,
  fullWidthStyles,
  focusVisibleStyles,
] as const

// layout's built-in `size` shorthand maps to width+height - strip it so Button's
// own `size` prop (sm/md/lg) doesn't bleed into layout CSS.
const safeLayout = (props: Record<string, unknown>) => layout({ ...props, size: undefined })

/**
 * The style props of the root. Styled-system parsers run after theme styleOverrides/variants, so
 * per-instance props (m, width, fontWeight, ...) always beat the theme.
 */
export const buttonSystemProps = [space, safeLayout, typography, border]
