import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type { StyleTheme, Theme } from '../theme/themes'
import { getFocusRing, getInputMinWidth } from './inputStyles'
import { inputVariantStyles } from './inputVariantStyles'

// The frame of a field - the root around the native element of TextInput and NativeSelect: written
// once so the two look the same in a form.

/** What the styles of the frame read: the field's resolved props. */
export interface InputFrameStyleProps {
  theme: StyleTheme
  color?: keyof Theme['palette']
  variant?: 'default' | 'outlined' | 'text' | 'underline'
  error?: boolean
  disabled?: boolean
  fullWidth?: boolean
  borderRadius?: keyof Theme['radii']
}

// Plain functions avoid the SSR crash: system() transformers returning nested CSS objects
// (e.g. '&:focus-within') cause stylis to throw in the server renderer.
const colorBorder = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: InputFrameStyleProps) => {
  return {
    borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.light`),
  }
}

// Keyboard-only focus ring on the wrapper (the inner element keeps `outline: none`).
// Covers every variant, including the borderless `default` / `text` that the
// `:focus-within` border-color change alone can't show.
const focusVisibleRing = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: InputFrameStyleProps) => ({
  '&:has(:focus-visible)': getFocusRing(theme, color, error),
})

const focusWithinColor = ({
  theme,
  color = themeDefault(theme, 'color', 'primary'),
  error,
}: InputFrameStyleProps) => ({
  '&:focus-within': {
    borderColor: error ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.main`),
  },
})

const borderRadiusStyle = ({
  variant: v = 'default',
  borderRadius,
  theme,
}: InputFrameStyleProps) => {
  if (v === 'underline' || v === 'text' || !borderRadius) return {}
  return { borderRadius: get(theme, `radii.${borderRadius}`) }
}

const layoutStyles = ({ theme, fullWidth, disabled }: InputFrameStyleProps) => ({
  minWidth: getInputMinWidth(theme),
  ...(fullWidth ? ({ display: 'flex', width: '100%' } as const) : {}),
  ...(disabled ? ({ opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' } as const) : {}),
})

/**
 * The styles of the frame, in order: its `base`, the variant's border, its radius, colors, focus, its
 * `surface` and layout. The base and the surface are each field's own.
 */
export const inputFrameStyles = <Base, Surface>(base: Base, surface: Surface) =>
  [
    base,
    inputVariantStyles,
    borderRadiusStyle,
    colorBorder,
    focusWithinColor,
    focusVisibleRing,
    surface,
    layoutStyles,
  ] as const
