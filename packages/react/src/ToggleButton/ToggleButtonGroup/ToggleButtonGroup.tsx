'use client'

import { useMemo } from 'react'
import { ToggleButtonGroupContext } from '@gild-ui/react-core/ToggleButton/ToggleButtonGroupContext'
import { ButtonGroup } from '#src/ButtonGroup'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { themeDefault } from '@gild-ui/core/theme'
import type { ButtonColor } from '@gild-ui/shared/props/Button'
import type { ButtonGroupOrientation } from '@gild-ui/shared/props/ButtonGroup'
import type { ToggleButtonValue } from '@gild-ui/shared/props/ToggleButton'
import {
  nextToggleGroupValue,
  toggleButtonGroupStyles,
} from '@gild-ui/shared/styles/ToggleButtonGroup'
import type { ToggleButtonGroupProps } from '@gild-ui/react-core/ToggleButton/ToggleButtonGroup/ToggleButtonGroup.types'

export type { ToggleButtonGroupProps } from '@gild-ui/react-core/ToggleButton/ToggleButtonGroup/ToggleButtonGroup.types'

interface GroupRootProps {
  orientation?: ButtonGroupOrientation
  color?: ButtonColor
}

const ToggleButtonGroupRoot = styled(ButtonGroup, {
  name: 'ToggleButtonGroup',
  label: 'ToggleButtonGroup',
})<GroupRootProps>(toggleButtonGroupStyles)

/**
 * A `ButtonGroup` of `ToggleButton`s with single (exclusive) or multiple selection,
 * provided to children via `ToggleButtonGroupContext`. Controlled - the consumer
 * owns `value`. Visual props (`color` / `size` / `disabled` / `fullWidth`) broadcast
 * through `ButtonGroup` as usual.
 */
export function ToggleButtonGroup({
  value = null,
  onChange,
  isExclusive = false,
  color: colorProp,
  children,
  style,
  className,
  ...rest
}: Readonly<ToggleButtonGroupProps>) {
  const theme = useTheme()
  const color = colorProp ?? themeDefault(theme, 'neutralColor', 'default')
  const context = useMemo(() => {
    const handleToggle = (buttonValue: ToggleButtonValue) => {
      onChange?.(nextToggleGroupValue(value, buttonValue, isExclusive))
    }
    return { value, onToggle: handleToggle }
  }, [value, onChange, isExclusive])

  return (
    <ToggleButtonGroupContext.Provider value={context}>
      <ToggleButtonGroupRoot color={color} {...rest} style={style} className={className}>
        {children}
      </ToggleButtonGroupRoot>
    </ToggleButtonGroupContext.Provider>
  )
}
