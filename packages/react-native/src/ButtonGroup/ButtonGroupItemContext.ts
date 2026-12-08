import { createContext } from 'react'
import { alpha, negate } from '@umber-style/react-native'
import { buttonGroupDividerColor, buttonGroupRadius } from '@gild-ui/shared/styles/ButtonGroup'
import type { ButtonColor, ButtonVariant } from '@gild-ui/shared/props/Button'
import type { ButtonGroupOrientation, ButtonGroupRadius } from '@gild-ui/shared/props/ButtonGroup'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'

// A phone has no `:first-of-type` or `> *`: what the web's group writes for its children with
// selectors, the phone's group tells each button through this context, and the button draws it.

/** Where a button sits in its group, and what of the group's look it draws. */
export interface ButtonGroupItem {
  position: 'first' | 'middle' | 'last' | 'only'
  orientation: ButtonGroupOrientation
  borderRadius?: ButtonGroupRadius
  variant: ButtonVariant
  color?: ButtonColor
  fullWidth: boolean
}

/** The place of the button in the group around it, or `null` outside a group. */
export const ButtonGroupItemContext = createContext<ButtonGroupItem | null>(null)

const corners = (orientation: ButtonGroupOrientation, position: ButtonGroupItem['position']) => {
  // A row's corners are on its start and end sides, so they follow the buttons right to left.
  const [first, last] =
    orientation === 'vertical'
      ? [
          ['borderTopLeftRadius', 'borderTopRightRadius'],
          ['borderBottomLeftRadius', 'borderBottomRightRadius'],
        ]
      : [
          ['borderTopStartRadius', 'borderBottomStartRadius'],
          ['borderTopEndRadius', 'borderBottomEndRadius'],
        ]
  return {
    rounded: position === 'first' ? first : last,
    square: position === 'first' ? last : first,
  }
}

/**
 * The look a button draws for its place in a group, after its own: the group's radius on its outer
 * corners only, every inner corner square; from the second button on, a negative margin that
 * collapses the doubled border, and the seam's color on its start (or top) edge.
 */
export const buttonGroupItemStyles = ({
  theme,
  groupItem,
}: {
  theme: StyleTheme
  groupItem?: ButtonGroupItem | null
}) => {
  if (!groupItem) return {}
  const { position, orientation, borderRadius, variant, color, fullWidth } = groupItem
  const r = buttonGroupRadius(theme, borderRadius)
  const isVertical = orientation === 'vertical'
  const own =
    position === 'only' || position === 'middle'
      ? { borderRadius: position === 'only' ? r : 0 }
      : (() => {
          const { rounded, square } = corners(orientation, position)
          return Object.fromEntries([
            ...rounded.map((corner) => [corner, r]),
            ...square.map((corner) => [corner, 0]),
          ])
        })()
  const seam =
    position === 'first' || position === 'only'
      ? {}
      : {
          [isVertical ? 'marginTop' : 'marginStart']: negate(theme.borderWidths.thin),
          [isVertical ? 'borderTopColor' : 'borderStartColor']: buttonGroupDividerColor(
            theme,
            variant,
            color,
            // The phone's: a color a native view takes.
            alpha
          ),
        }
  return { ...own, ...seam, ...(fullWidth && { flex: 1 }) }
}
