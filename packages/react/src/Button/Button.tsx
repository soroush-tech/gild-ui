'use client'

import {
  forwardRef,
  useContext,
  type ButtonHTMLAttributes,
  type ForwardedRef,
  type ReactNode,
} from 'react'
import { CircularProgress } from '../CircularProgress'
import { ButtonGroupContext } from '../ButtonGroup/ButtonGroupContext'
import type {
  SpaceProps,
  LayoutProps,
  BorderProps,
  TypographyProps,
} from '@soroush.tech/styled-system'
import { alpha, styled } from '../style/styled'
import { type AppTheme as Theme } from '../theme/themes'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { border, space, layout, typography } from '@soroush.tech/styled-system'
import { getAnchorRel } from '@gild-ui/core/utils'
import { themeDefault } from '@gild-ui/core/theme'
import { useDefaultProps } from '../theme/hooks/useDefaultProps'
import { useTheme } from '../styleEngine'
import { mergeOverrides, type SlotProps, type StyleOverride } from '../style/overrides'
import type { ButtonSlot, ButtonVariant } from './Button.types'
import type { ThemeColor } from '@gild-ui/core/theme'

/** Augmentable via the `ButtonVariants` interface, or defined by a registered theme - style new values through `theme.components.Button.variants`. */
export type ButtonColor = ThemeColor
export type ButtonSize = keyof Theme['sizes']
export type ButtonShape = 'square' | 'rounded' | 'pill'
export type ButtonLoadingPosition = 'start' | 'end' | 'center'
/** Valid values for the gap prop - resolves against theme.space. */
export type GapToken = keyof Theme['space']

export interface ButtonProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'style'>,
    SpaceProps,
    LayoutProps,
    BorderProps,
    TypographyProps {
  /** Visual style - filled, stroked, or ghost. Default: `'contained'`, overridable via `theme.defaults.buttonVariant`. */
  variant?: ButtonVariant
  /** Color palette - maps to `theme.palette[color]`. Default: `'primary'`, overridable via `theme.defaults.color`. */
  color?: ButtonColor
  /** Size token - controls padding and font size. Default: `'md'`, overridable via `theme.defaults.size`. */
  size?: ButtonSize
  /** Gap between icon and label - resolves against theme.space. Default: `1` (8px). */
  gap?: GapToken
  /** Icon rendered before the label. */
  startIcon?: ReactNode
  /** Icon rendered after the label. */
  endIcon?: ReactNode
  /** Stretch button to full container width. */
  fullWidth?: boolean
  /** Shows loading indicator and disables the button. */
  loading?: boolean
  /** Custom loading element. Default: animated spinner. */
  loadingIndicator?: ReactNode
  /**
   * Corner shape - sets the default `borderRadius`.
   * `"square"` → 0 · `"rounded"` → `theme.radii.md` (default) · `"pill"` → 9999px
   * The `borderRadius` prop always overrides this.
   */
  shape?: ButtonShape
  /** Where the loading indicator appears. Default: `"center"`. */
  loadingPosition?: ButtonLoadingPosition
  /** The URL to link to when the button is clicked. If defined, an `a` element will be used as the root node. */
  href?: string
  /** Anchor `target` - only meaningful when `href` is set. */
  target?: string
  /** Anchor `rel` - only meaningful when `href` is set. */
  rel?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<ButtonSlot>
}

const shouldForwardProp = createShouldForwardProp([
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

// ─── Internal sub-components ──────────────────────────────────────────────────

const ButtonLabel = styled('span', {
  name: 'Button',
  slot: 'label',
  label: 'ButtonLabel',
  shouldForwardProp: (prop) => prop !== 'invisible',
})<{ invisible?: boolean }>(({ invisible }) => ({
  display: 'inherit',
  alignItems: 'inherit',
  justifyContent: 'inherit',
  // opacity: 0 keeps text in the accessibility tree (unlike visibility: hidden),
  // so the button retains its accessible name while loading.
  ...(invisible && { opacity: 0 }),
}))

const LoadingCenter = styled('span', { name: 'Button', slot: 'loader', label: 'ButtonLoader' })({
  position: 'absolute',
  left: '50%',
  top: '50%',
  transform: 'translate(-50%, -50%)',
  display: 'flex',
  alignItems: 'center',
})

const ButtonIcon = styled('span', { name: 'Button', slot: 'icon', label: 'ButtonIcon' })({
  display: 'inline-flex',
  alignItems: 'center',
  fontSize: 'inherit',
  lineHeight: 'inherit',
  flexShrink: 0,
})

// ─── Styling functions ────────────────────────────────────────────────────────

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
  transition:
    'background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease',
  '&:disabled': {
    cursor: 'not-allowed',
    opacity: 0.5,
  },
}

const sizeVariants = ({ theme, size }: ButtonRootProps & { theme: Theme }) => {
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
}: ButtonProps & { theme: Theme }) => {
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

// square → 0  /  rounded → themeDefault(theme, 'borderRadius', 'md')  /  pill → 9999px
const shapeVariants = ({ shape = 'square', theme }: ButtonProps & { theme: Theme }) => {
  if (shape === 'pill') {
    return { borderRadius: '9999px' }
  }
  if (shape === 'rounded') {
    return { borderRadius: theme.radii[themeDefault(theme, 'borderRadius', 'md')] }
  }
  return { borderRadius: 0 }
}

const fullWidthStyles = ({ fullWidth }: ButtonProps) => (fullWidth ? { width: '100%' } : {})

// Keyboard-only focus ring in the brand primary color. `outline: none` stays the
// resting base (above), so pointer clicks show no ring.
const focusVisibleStyles = ({ theme }: { theme: Theme }) => ({
  '&:focus-visible': {
    outline: `2px solid ${theme.palette[themeDefault(theme, 'color', 'primary')].main}`,
    outlineOffset: '2px',
  },
})

// layout's built-in `size` shorthand maps to width+height - strip it so Button's
// own `size` prop (sm/md/lg) doesn't bleed into layout CSS.
const safeLayout = (props: ButtonProps & { theme?: Theme }) => layout({ ...props, size: undefined })

// ─── Styled root ──────────────────────────────────────────────────────────────

type ButtonRootProps = Omit<ButtonProps, 'size'> & { size: ButtonSize }

const ButtonRoot = styled('button', {
  name: 'Button',
  label: 'Button',
  shouldForwardProp,
  // Styled-system parsers run after theme styleOverrides/variants, so
  // per-instance props (m, width, fontWeight, ...) always beat the theme.
  systemProps: [space, safeLayout, typography, border],
})<ButtonRootProps>(
  baseStyles,
  sizeVariants,
  variantStyles,
  shapeVariants,
  fullWidthStyles,
  focusVisibleStyles
)

// ─── Public component ─────────────────────────────────────────────────────────

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant,
    color,
    size,
    shape,
    gap = 1,
    fontWeight = 'bold',
    letterSpacing = 'tight',
    startIcon,
    endIcon,
    fullWidth,
    loading = false,
    loadingIndicator,
    loadingPosition = 'center',
    children,
    disabled,
    href,
    target,
    rel,
    style,
    className,
    slotProps,
    ...rest
  }: Readonly<ButtonProps>,
  ref: ForwardedRef<HTMLButtonElement>
) {
  // Resolution: explicit prop → enclosing ButtonGroup → theme.components.Button.defaultProps
  // → theme.defaults.* → literal fallback.
  const group = useContext(ButtonGroupContext)
  const theme = useTheme()
  const dp = useDefaultProps('Button')
  const resolvedVariant =
    variant ?? group.variant ?? dp.variant ?? themeDefault(theme, 'buttonVariant', 'contained')
  const resolvedColor = color ?? group.color ?? dp.color ?? themeDefault(theme, 'color', 'primary')
  const resolvedSize = size ?? group.size ?? dp.size ?? themeDefault(theme, 'size', 'md')
  const resolvedShape = shape ?? dp.shape ?? 'square'
  const resolvedFullWidth = fullWidth ?? group.fullWidth ?? false
  const resolvedDisabled = (disabled ?? group.disabled ?? false) || loading

  const indicator = loadingIndicator ?? <CircularProgress size={16} color="inherit" />
  const isCenter = loading && loadingPosition === 'center'
  const start = loading && loadingPosition === 'start' ? indicator : startIcon
  const end = loading && loadingPosition === 'end' ? indicator : endIcon

  return (
    <ButtonRoot
      as={href == null ? undefined : 'a'}
      href={href}
      target={target}
      rel={getAnchorRel(target, rel)}
      variant={resolvedVariant}
      color={resolvedColor}
      size={resolvedSize}
      shape={resolvedShape}
      gap={gap}
      fontWeight={fontWeight}
      letterSpacing={letterSpacing}
      fullWidth={resolvedFullWidth}
      disabled={resolvedDisabled}
      aria-busy={loading || undefined}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
      ref={ref}
    >
      {start != null && <ButtonIcon {...slotProps?.icon}>{start}</ButtonIcon>}
      <ButtonLabel invisible={isCenter} {...slotProps?.label}>
        {children}
      </ButtonLabel>
      {isCenter && <LoadingCenter {...slotProps?.loader}>{indicator}</LoadingCenter>}
      {end != null && <ButtonIcon {...slotProps?.icon}>{end}</ButtonIcon>}
    </ButtonRoot>
  )
})
