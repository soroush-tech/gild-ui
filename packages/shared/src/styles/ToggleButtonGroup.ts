import { themeDefault } from '@gild-ui/core/theme'
import type { ButtonColor } from '../props/Button'
import type { ButtonGroupOrientation } from '../props/ButtonGroup'
import type { ToggleButtonValue } from '../props/ToggleButton'
import type { StyleTheme } from '../theme/themes'

/** The selection of a group: a value or `null` when exclusive, a list otherwise. */
type Selection = ToggleButtonValue | ToggleButtonValue[] | null | undefined

/** Whether the button of `value` is selected in a group whose value is `groupValue`. */
export const isToggleValueSelected = (value: ToggleButtonValue, groupValue: Selection) => {
  if (groupValue == null) return false
  return Array.isArray(groupValue) ? groupValue.includes(value) : groupValue === value
}

/**
 * The group's next value when the button of `buttonValue` is pressed: exclusive, that value, or
 * `null` when it was the selected one; otherwise the list with the value added or taken out.
 */
export const nextToggleGroupValue = (
  groupValue: Selection,
  buttonValue: ToggleButtonValue,
  isExclusive: boolean
): ToggleButtonValue | ToggleButtonValue[] | null => {
  if (isExclusive) return groupValue === buttonValue ? null : buttonValue
  const current = Array.isArray(groupValue) ? groupValue : []
  return current.includes(buttonValue)
    ? current.filter((v) => v !== buttonValue)
    : [...current, buttonValue]
}

/** What the root's styles read. */
export interface ToggleButtonGroupStyleProps {
  theme: StyleTheme
  orientation?: ButtonGroupOrientation
  color?: ButtonColor
}

// ButtonGroup's outlined divider logic clears each trailing child's leading border
// edge; restore it on selected children so their active-color outline stays closed. A row's
// leading edge is its start side, so it follows the buttons right to left - with or without the
// plugin, which leaves logical properties as they are.
export const toggleButtonGroupStyles = ({
  theme,
  orientation = 'horizontal',
  color = themeDefault(theme, 'neutralColor', 'default'),
}: ToggleButtonGroupStyleProps) => {
  const edge = orientation === 'vertical' ? 'borderTopColor' : 'borderInlineStartColor'
  return {
    '& > [aria-pressed="true"]:not(:first-of-type)': {
      [edge]: theme.palette[color].main,
    },
  }
}
