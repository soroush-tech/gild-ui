'use client'

import { useContext, type MouseEvent } from 'react'
import {
  toggleButtonColors,
  toggleButtonShouldForwardProp,
} from '@gild-ui/shared/styles/ToggleButton'
import { isToggleValueSelected } from '@gild-ui/shared/styles/ToggleButtonGroup'
import { ButtonFrame } from '#src/Button/ButtonFrame'
import { ButtonRoot } from '#src/Button/buttonParts'
import { ButtonGroupContext } from '#src/ButtonGroup/ButtonGroupContext'
import { alpha, useTheme } from '#src/engine/styleEngine'
import { useDefaultProps } from '#src/hooks/useDefaultProps'
import { styled } from '#src/style/styled'
import { ToggleButtonGroupContext } from '../ToggleButtonGroupContext'
import { toggleButtonStyles, type ToggleButtonStyleProps } from '../ToggleButton.styles'
import type { ToggleButtonProps } from '@gild-ui/react-core/ToggleButton/ToggleButton/ToggleButton.types'

const ToggleButtonRoot = styled(ButtonRoot, {
  name: 'ToggleButton',
  label: 'ToggleButton',
  shouldForwardProp: toggleButtonShouldForwardProp,
})<ToggleButtonStyleProps>(...toggleButtonStyles)

/**
 * An outlined `Button` that is on or off, in the colours of its state: `aria-pressed` on the web, a
 * toggle button (`aria-checked`) to a phone's screen reader. In a `ToggleButtonGroup` it is selected
 * from the group's value and tells the group when it is pressed. Its props are `@gild-ui/react`'s.
 */
export function ToggleButton({
  value,
  isSelected,
  color,
  onChange,
  onClick,
  type = 'button',
  ...rest
}: Readonly<ToggleButtonProps>) {
  const group = useContext(ToggleButtonGroupContext)
  // Size / disabled / fullWidth are resolved by Button itself; color is resolved here too because the
  // selected-state styles need it. Explicit props win.
  const buttonGroup = useContext(ButtonGroupContext)
  const theme = useTheme()
  const selected = isSelected ?? isToggleValueSelected(value, group.value)
  const dp = useDefaultProps('ToggleButton')
  const resolvedColor = color ?? buttonGroup.color ?? dp.color ?? 'default'
  // The colour of its text and icons on a phone; the shared colours read the theme's colours alone.
  const { text } = toggleButtonColors(theme, resolvedColor, selected, alpha)

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    group.onToggle?.(value)
    onChange?.(value)
  }

  return (
    <ButtonFrame
      root={ToggleButtonRoot}
      rootProps={{ isSelected: selected }}
      tone={text}
      type={type}
      variant="outlined"
      color={resolvedColor}
      aria-pressed={selected}
      onClick={handleClick}
      value={value}
      {...rest}
    />
  )
}
