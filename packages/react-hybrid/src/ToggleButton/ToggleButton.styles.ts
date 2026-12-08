import type { ButtonColor } from '@gild-ui/shared/props/Button'
import type { ButtonGroupItem } from '@gild-ui/shared/props/ButtonGroup'
import { toggleButtonColors } from '@gild-ui/shared/styles/ToggleButton'
import {
  alpha,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { onState } from '../style/states'

/** What the styles of the root read: the values the component and Button resolved. */
export interface ToggleButtonStyleProps {
  color: ButtonColor
  isSelected: boolean
  disabled: boolean
  groupItem: ButtonGroupItem | null
}

/**
 * The edge a button after the first of a group joins its neighbour by: its start edge in a row, its top
 * one in a column, drawn in `color`. A toggle's border colour is written after Button's place in the
 * group, so it writes the edge again: the seam (none, as an outlined button's own border is the seam),
 * or a selected button's colour, which closes its outline.
 */
const joinedEdge = (groupItem: ButtonGroupItem | null, color: string): SharedStyleObject | null => {
  if (groupItem === null || groupItem.position === 'first' || groupItem.position === 'only')
    return null
  if (groupItem.orientation === 'vertical') return { borderTopColor: color }
  return { web: { borderInlineStartColor: color }, native: { borderStartColor: color } }
}

/**
 * Over Button's `outlined` look (the toggle's styles win): selected, a translucent fill in its colour (a
 * stronger one under the pointer and while pressed), its text and border in that colour, its joined edge
 * too; unselected, neutral text and border.
 */
const toggleButtonState: SharedStyleFunction<StyleTheme, ToggleButtonStyleProps> = ({
  theme,
  color,
  isSelected,
  disabled,
  groupItem,
}) => {
  // The shared colours read the theme's palette, text and border colours, the same in both themes'
  // types (only the lengths differ).
  const colors = toggleButtonColors(
    theme as unknown as Parameters<typeof toggleButtonColors>[0],
    color,
    isSelected,
    alpha
  )
  const edge = joinedEdge(groupItem, isSelected ? colors.border : 'transparent')
  return {
    borderColor: colors.border,
    ...(isSelected && {
      backgroundColor: colors.fill,
      ...(!disabled && {
        ...onState('hovered', { backgroundColor: colors.activeFill }),
        ...onState('pressed', { backgroundColor: colors.activeFill }),
      }),
    }),
    ...edge,
    web: { color: colors.text, ...edge?.web },
  }
}

/** The styles of the root, in the order they are written. */
export const toggleButtonStyles = [toggleButtonState] as const
