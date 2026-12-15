import { themeDefault } from '@gild-ui/core/theme'
import type { ButtonColor, ButtonVariant } from '@gild-ui/shared/props/Button'
import type { ButtonGroupItem, ButtonGroupOrientation } from '@gild-ui/shared/props/ButtonGroup'
import {
  alpha,
  negate,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'

/** What the styles of the root read: the group's resolved props. */
export interface ButtonGroupStyleProps {
  orientation: ButtonGroupOrientation
  fullWidth: boolean
}

/**
 * A row (or a column) as wide as its buttons, inline on the web, or as wide as its container with
 * `fullWidth`.
 */
const groupRoot: SharedStyleFunction<StyleTheme, ButtonGroupStyleProps> = ({
  orientation,
  fullWidth,
}) => ({
  flexDirection: orientation === 'vertical' ? 'column' : 'row',
  ...(fullWidth
    ? { width: '100%', web: { display: 'flex' }, native: { alignSelf: 'stretch' } }
    : { web: { display: 'inline-flex' }, native: { alignSelf: 'flex-start' } }),
})

/** The styles of the root, in the order they are written. */
export const buttonGroupStyles = [groupRoot] as const

/**
 * The colour of the seam between two buttons: none for `outlined` buttons, whose own border is the
 * seam, the colour's `dark` shade for `contained` ones, a translucent `main` for the others.
 */
const dividerColor = (theme: StyleTheme, variant: ButtonVariant, color?: ButtonColor) => {
  if (variant === 'outlined') return 'transparent'
  const { main, dark } = theme.palette[color ?? themeDefault(theme, 'color', 'primary')]
  return variant === 'contained' ? dark : alpha(main, 0.5)
}

/** The corners a button rounds with the group's radius: its leading ones and its trailing ones. */
const cornersOf = (
  orientation: ButtonGroupOrientation,
  isLeading: boolean,
  isTrailing: boolean,
  radius: number
): SharedStyleObject => {
  const leading = isLeading ? radius : 0
  const trailing = isTrailing ? radius : 0
  // A row's corners are on its start and end sides, so they follow the buttons right to left; a
  // column's are at its top and its bottom.
  return orientation === 'vertical'
    ? {
        borderStartStartRadius: leading,
        borderStartEndRadius: leading,
        borderEndStartRadius: trailing,
        borderEndEndRadius: trailing,
      }
    : {
        borderStartStartRadius: leading,
        borderEndStartRadius: leading,
        borderStartEndRadius: trailing,
        borderEndEndRadius: trailing,
      }
}

/**
 * The seam on the start (or top) edge of a button after the first: a negative margin of `overlap` that
 * collapses the doubled border, and the seam's colour.
 */
const seamOf = (
  orientation: ButtonGroupOrientation,
  overlap: ReturnType<typeof negate>,
  divider: string
): SharedStyleObject =>
  orientation === 'vertical'
    ? { marginTop: overlap, borderTopColor: divider }
    : {
        marginInlineStart: overlap,
        web: { borderInlineStartColor: divider },
        native: { borderStartColor: divider },
      }

/**
 * The look a button draws for its place in a group, after its own: the group's radius on its outer
 * corners only, every inner corner square; from the second button on, a negative margin that collapses
 * the doubled border, and the seam's colour on its start (or top) edge; a share of a full width.
 */
export const buttonGroupItemStyles: SharedStyleFunction<
  StyleTheme,
  { groupItem?: ButtonGroupItem | null }
> = ({ theme, groupItem }) => {
  if (!groupItem) return null
  const { position, orientation, borderRadius, variant, color, fullWidth } = groupItem
  const radius = theme.radii[borderRadius ?? themeDefault(theme, 'borderRadius', 'md')]
  const isLeading = position === 'first' || position === 'only'
  const isTrailing = position === 'last' || position === 'only'
  const seam = isLeading
    ? null
    : seamOf(orientation, negate(theme.borderWidths.thin), dividerColor(theme, variant, color))
  return {
    ...cornersOf(orientation, isLeading, isTrailing, radius),
    ...seam,
    ...(fullWidth && { flex: 1 }),
  }
}
