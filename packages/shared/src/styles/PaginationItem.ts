import { transition, transitions } from '@umber-style/motion'
import { alpha } from '@umber-style/core'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { get, space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type { IconName } from '../props/Icon'
import type {
  PaginationItemColor,
  PaginationItemShape,
  PaginationItemSize,
  PaginationItemVariant,
} from '../props/PaginationItem'
import type { StyleTheme } from '../theme/themes'

/** The item's own look props stay off the element. */
export const paginationItemShouldForwardProp = createShouldForwardProp([
  ...props,
  'isSelected',
  'variant',
  'shape',
  'size',
])

/** The style props of the item and the ellipsis, after the theme's overrides. */
export const paginationItemSystemProps = [space]

/** The glyph of each control that moves: the registry icon. */
export const paginationNavIcons: Record<'first' | 'previous' | 'next' | 'last', IconName> = {
  first: 'first_page',
  previous: 'chevron_left',
  next: 'chevron_right',
  last: 'last_page',
}

/** What the styles of an item read. */
export interface PaginationItemStyleProps {
  theme: StyleTheme
  isSelected?: boolean
  color?: PaginationItemColor
  variant?: PaginationItemVariant
  shape?: PaginationItemShape
  size?: PaginationItemSize
}

/**
 * The side of an item for each density token. Partial on purpose: the sizes a theme adds fall back to
 * the `md` side.
 */
export const paginationItemDimensions: Partial<Record<PaginationItemSize, string>> &
  Record<'md', string> = {
  sm: '1.75rem',
  md: '2rem',
  lg: '2.5rem',
}

const baseStyles = {
  appearance: 'none' as const,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  outline: 'none',
  cursor: 'pointer',
  backgroundColor: 'transparent',
  fontFamily: 'inherit',
  ...transitions(
    ['background-color', 'color', 'border-color'].map((property) =>
      transition({ property, duration: 150, easing: 'ease' })
    )
  ),
  '&:disabled': {
    cursor: 'not-allowed',
    opacity: 0.5,
  },
}

/** Square-ish: the side of the density token, and the font size of `theme.sizes`. */
export const paginationItemSizeStyles = ({
  theme,
  size = themeDefault(theme, 'size', 'md'),
}: PaginationItemStyleProps) => ({
  minWidth: paginationItemDimensions[size] ?? paginationItemDimensions.md,
  height: paginationItemDimensions[size] ?? paginationItemDimensions.md,
  fontSize: theme.fontSizes[theme.sizes[size].fontSize],
})

/** `circular` is a pill; `rounded` takes the theme's radius of grouped controls. */
export const paginationItemShapeStyles = ({
  theme,
  shape = themeDefault(theme, 'paginationShape', 'circular'),
}: PaginationItemStyleProps) =>
  shape === 'rounded'
    ? { borderRadius: theme.radii[themeDefault(theme, 'borderRadius', 'md')] }
    : { borderRadius: '9999px' }

/** The selected item is filled with its color; the others are text, tinted under the pointer. */
export const paginationItemColorStyles = ({
  theme,
  variant = themeDefault(theme, 'paginationVariant', 'text'),
  color = themeDefault(theme, 'color', 'primary'),
  isSelected,
}: PaginationItemStyleProps) => {
  const c = theme.palette[color]
  if (isSelected) {
    return {
      backgroundColor: c.main,
      color: c.contrastText,
      border: `${theme.borderWidths.thin} solid ${variant === 'outlined' ? c.main : 'transparent'}`,
      '&:hover:not(:disabled)': { backgroundColor: c.dark },
    }
  }
  return {
    color: get(theme, 'text.primary'),
    border: `${theme.borderWidths.thin} solid ${
      variant === 'outlined' ? get(theme, 'border.light') : 'transparent'
    }`,
    '&:hover:not(:disabled)': { backgroundColor: alpha(c.main, 0.08) },
  }
}

const focusVisibleStyles = ({ theme }: { theme: StyleTheme }) => ({
  '&:focus-visible': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: '2px',
  },
})

/**
 * The styles of an item, in order. Each platform adds the turn of its glyph after them
 * (`paginationGlyphTransform`).
 */
export const paginationItemStyles = [
  baseStyles,
  paginationItemSizeStyles,
  paginationItemShapeStyles,
  paginationItemColorStyles,
  focusVisibleStyles,
] as const

/**
 * The `transform` of the first, previous, next and last glyphs in each direction, for the engine's
 * `dir()`: they point along the row, so right to left they turn around.
 */
export const paginationGlyphTransform = { rtl: 'scaleX(-1)' }

/** The styles of an ellipsis, in order: as large as an item, in the secondary text color. */
export const paginationEllipsisStyles = [
  { display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
  paginationItemSizeStyles,
  ({ theme }: { theme: StyleTheme }) => ({ color: get(theme, 'text.secondary') }),
] as const
