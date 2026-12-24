'use client'

import { useContext, type MouseEvent } from 'react'
import { ToggleButtonGroupContext } from '@gild-ui/react-core/ToggleButton/ToggleButtonGroupContext'
import { Button } from '#src/Button'
import { ButtonGroupContext } from '#src/ButtonGroup'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { themeDefault } from '@gild-ui/core/theme'
import type { ButtonColor } from '@gild-ui/shared/props/Button'
import {
  toggleButtonShouldForwardProp,
  toggleButtonStyles,
} from '@gild-ui/shared/styles/ToggleButton'
import { isToggleValueSelected } from '@gild-ui/shared/styles/ToggleButtonGroup'
import type { ToggleButtonProps } from '@gild-ui/react-core/ToggleButton/ToggleButton/ToggleButton.types'

export type { ToggleButtonProps } from '@gild-ui/react-core/ToggleButton/ToggleButton/ToggleButton.types'

interface ToggleButtonRootProps {
  isSelected?: boolean
  color?: ButtonColor
}

const ToggleButtonRoot = styled(Button, {
  name: 'ToggleButton',
  label: 'ToggleButton',
  shouldForwardProp: toggleButtonShouldForwardProp,
})<ToggleButtonRootProps>(toggleButtonStyles)

export function ToggleButton({
  value,
  isSelected,
  color,
  onChange,
  onClick,
  type = 'button',
  style,
  className,
  ...rest
}: Readonly<ToggleButtonProps>) {
  const group = useContext(ToggleButtonGroupContext)
  // Size / disabled / fullWidth are resolved by Button itself; color is resolved
  // here too because the selected-state styles need it. Explicit props win.
  const buttonGroup = useContext(ButtonGroupContext)
  const theme = useTheme()
  const selected = isSelected ?? isToggleValueSelected(value, group.value)
  const resolvedColor = color ?? buttonGroup.color ?? themeDefault(theme, 'neutralColor', 'default')

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    group.onToggle?.(value)
    onChange?.(value)
  }

  return (
    <ToggleButtonRoot
      type={type}
      variant="outlined"
      isSelected={selected}
      color={resolvedColor}
      aria-pressed={selected}
      onClick={handleClick}
      value={value}
      {...rest}
      style={style}
      className={className}
    />
  )
}
