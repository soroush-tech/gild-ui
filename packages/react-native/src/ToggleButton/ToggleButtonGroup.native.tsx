import { useMemo } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { ButtonGroup } from '../ButtonGroup'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { ToggleButtonGroupContext } from '@gild-ui/react-core/ToggleButton/ToggleButtonGroupContext'
import { nextToggleGroupValue } from '@gild-ui/shared/styles/ToggleButtonGroup'
import type { ToggleButtonValue } from '@gild-ui/shared/props/ToggleButton'
import type { ToggleButtonGroupProps } from '@gild-ui/react-core/ToggleButton/ToggleButtonGroup/ToggleButtonGroup.types'

// The phone's ToggleButtonGroup, over the same props as the web's: the phone's `ButtonGroup`, which
// joins its buttons and gives them its look, and the selection given to them through
// `ToggleButtonGroupContext`. The web restores the edge of a selected button from the group with a
// selector; on a phone the selected button draws it.

const ToggleButtonGroupRoot = styled(ButtonGroup, {
  name: 'ToggleButtonGroup',
  label: 'ToggleButtonGroup',
})()

/**
 * A `ButtonGroup` of `ToggleButton`s with single (exclusive) or multiple selection, provided to its
 * buttons through `ToggleButtonGroupContext`. Controlled: the app owns `value`.
 */
export function ToggleButtonGroup({
  value = null,
  onChange,
  isExclusive = false,
  color,
  style,
  className,
  ...rest
}: Readonly<ToggleButtonGroupProps>) {
  const theme = useTheme()
  const context = useMemo(
    () => ({
      value,
      onToggle: (buttonValue: ToggleButtonValue) =>
        onChange?.(nextToggleGroupValue(value, buttonValue, isExclusive)),
    }),
    [value, onChange, isExclusive]
  )
  return (
    <ToggleButtonGroupContext.Provider value={context}>
      <ToggleButtonGroupRoot
        color={color ?? themeDefault(theme, 'neutralColor', 'default')}
        {...rest}
        {...mergeOverrides({ style, className })}
      />
    </ToggleButtonGroupContext.Provider>
  )
}
