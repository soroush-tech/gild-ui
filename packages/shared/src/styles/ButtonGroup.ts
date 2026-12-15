import { alpha, negate } from '@umber-style/core'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { get, space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type { ButtonColor, ButtonVariant } from '../props/Button'
import type {
  ButtonGroupItemPosition,
  ButtonGroupOrientation,
  ButtonGroupRadius,
} from '../props/ButtonGroup'
import type { StyleTheme } from '../theme/themes'

export const buttonGroupShouldForwardProp = createShouldForwardProp([
  ...props,
  'orientation',
  'fullWidth',
  'variant',
])

/** What the styles of the root read: the group's resolved props. */
export interface ButtonGroupStyleProps {
  orientation?: ButtonGroupOrientation
  borderRadius?: ButtonGroupRadius
  variant?: ButtonVariant
  color?: ButtonColor
  fullWidth?: boolean
}

/** Where the child at `index` of `count` sits in its group. */
export const buttonGroupItemPosition = (index: number, count: number): ButtonGroupItemPosition => {
  if (count === 1) return 'only'
  if (index === 0) return 'first'
  return index === count - 1 ? 'last' : 'middle'
}

/** The radius of the group's outer corners: its own, or the theme's default (`md`). */
export const buttonGroupRadius = (theme: StyleTheme, borderRadius?: ButtonGroupRadius) =>
  get(theme, `radii.${borderRadius ?? themeDefault(theme, 'borderRadius', 'md')}`)

/**
 * The color of the seam between two buttons: none for `outlined` buttons, whose own border is the
 * seam, the color's `dark` shade for `contained` ones, a translucent `main` for `text` ones, made by
 * `translucent`: the engine's `alpha`, or a platform's own.
 */
export const buttonGroupDividerColor = (
  theme: StyleTheme,
  variant: ButtonVariant = 'outlined',
  color: ButtonColor = themeDefault(theme, 'color', 'primary'),
  translucent: (color: string, opacity: number) => unknown = alpha
) => {
  if (variant === 'outlined') return 'transparent'
  return variant === 'contained'
    ? get(theme, `palette.${color}.dark`)
    : translucent(get(theme, `palette.${color}.main`), 0.5)
}

// Adjacent buttons merge: doubled borders collapse via a negative margin, and the
// group's `borderRadius` rounds only its outer corners - the first/last buttons keep
// their leading/trailing corners, every inner corner is squared. `:only-child` comes
// last so a lone button keeps the full radius on all four corners.
const orientationStyles = ({
  theme,
  orientation = 'horizontal',
  borderRadius,
}: ButtonGroupStyleProps & { theme: StyleTheme }) => {
  const overlap = negate(theme.borderWidths.thin)
  const r = buttonGroupRadius(theme, borderRadius)
  if (orientation === 'vertical') {
    return {
      flexDirection: 'column' as const,
      '& > *:first-of-type': {
        borderTopLeftRadius: r,
        borderTopRightRadius: r,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
      },
      '& > *:last-of-type': {
        borderBottomLeftRadius: r,
        borderBottomRightRadius: r,
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
      },
      '& > *:not(:first-of-type):not(:last-of-type)': { borderRadius: 0 },
      '& > *:only-child': { borderRadius: r },
      '& > *:not(:first-of-type)': { marginTop: overlap },
    }
  }
  // A row's corners, overlap and seam are on its start and end sides, so they follow the buttons
  // right to left - with or without the plugin, which leaves logical properties as they are.
  return {
    flexDirection: 'row' as const,
    '& > *:first-of-type': {
      borderStartStartRadius: r,
      borderEndStartRadius: r,
      borderStartEndRadius: 0,
      borderEndEndRadius: 0,
    },
    '& > *:last-of-type': {
      borderStartEndRadius: r,
      borderEndEndRadius: r,
      borderStartStartRadius: 0,
      borderEndStartRadius: 0,
    },
    '& > *:not(:first-of-type):not(:last-of-type)': { borderRadius: 0 },
    '& > *:only-child': { borderRadius: r },
    '& > *:not(:first-of-type)': { marginInlineStart: overlap },
  }
}

// Each seam is painted on the leading edge of the trailing button (its start edge when
// horizontal, top edge when vertical) so exactly one border shows there:
// - `outlined` buttons already carry a main-colored border, so the trailing edge is
//   made `transparent` - otherwise the `-thin` overlap would stack two borders and
//   render a doubled/misaligned line. The width is kept, so nothing shifts.
// - `contained` / `text` buttons have transparent side borders, so a visible divider
//   is drawn instead (the color's `dark` shade, or a translucent `main`).
const dividerStyles = ({
  theme,
  orientation = 'horizontal',
  variant,
  color,
}: ButtonGroupStyleProps & { theme: StyleTheme }) => {
  const edge = orientation === 'vertical' ? 'borderTopColor' : 'borderInlineStartColor'
  return {
    '& > *:not(:first-of-type)': { [edge]: buttonGroupDividerColor(theme, variant, color) },
  }
}

const fullWidthStyles = ({ fullWidth }: ButtonGroupStyleProps) =>
  fullWidth ? { display: 'flex', width: '100%', '& > *': { flex: 1 } } : {}

/** The styles of the root, in the order they are written. */
export const buttonGroupStyles = [
  { display: 'inline-flex' },
  orientationStyles,
  dividerStyles,
  fullWidthStyles,
] as const

/** The style props of the root. */
export const buttonGroupSystemProps = [space]
