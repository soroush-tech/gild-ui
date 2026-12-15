'use client'

import { useMemo, type ComponentType } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import type { ToggleButtonValue } from '@gild-ui/shared/props/ToggleButton'
import { nextToggleGroupValue } from '@gild-ui/shared/styles/ToggleButtonGroup'
import { ButtonGroupFrame } from '../../ButtonGroup/ButtonGroupFrame'
import { ButtonGroupRoot } from '../../ButtonGroup/buttonGroupParts'
import { useTheme } from '../../engine/styleEngine'
import { styled } from '../../style/styled'
import { ToggleButtonGroupContext } from '../ToggleButtonGroupContext'
import type { ToggleButtonGroupProps } from '../../../../react/src/ToggleButton/ToggleButtonGroup/ToggleButtonGroup.types'

// A selected button draws its own edge where the group draws the seam: the group has no look of its own
// beyond `ButtonGroup`'s, and the theme's `ToggleButtonGroup` looks.
const ToggleButtonGroupRoot = styled(ButtonGroupRoot, {
  name: 'ToggleButtonGroup',
  label: 'ToggleButtonGroup',
})() as unknown as ComponentType<Record<string, unknown>>

/**
 * A `ButtonGroup` of `ToggleButton`s with single (`isExclusive`) or multiple selection, given to its
 * buttons through `ToggleButtonGroupContext`. Controlled: the app owns `value`. Its props are
 * `@gild-ui/react`'s.
 */
export function ToggleButtonGroup({
  value = null,
  onChange,
  isExclusive = false,
  color,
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
      <ButtonGroupFrame
        root={ToggleButtonGroupRoot}
        color={color ?? themeDefault(theme, 'neutralColor', 'default')}
        {...rest}
      />
    </ToggleButtonGroupContext.Provider>
  )
}
