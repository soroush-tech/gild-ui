'use client'

import { useContext, type ComponentType, type MouseEvent } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import {
  toggleButtonColors,
  toggleButtonShouldForwardProp,
} from '@gild-ui/shared/styles/ToggleButton'
import { isToggleValueSelected } from '@gild-ui/shared/styles/ToggleButtonGroup'
import { ButtonFrame } from '../../Button/ButtonFrame'
import { ButtonRoot } from '../../Button/buttonParts'
import { ButtonGroupContext } from '../../ButtonGroup/ButtonGroupContext'
import { alpha, useTheme } from '../../engine/styleEngine'
import { styled } from '../../style/styled'
import { ToggleButtonGroupContext } from '../ToggleButtonGroupContext'
import { toggleButtonStyles, type ToggleButtonStyleProps } from '../ToggleButton.styles'
import type { ToggleButtonProps } from '../../../../react/src/ToggleButton/ToggleButton/ToggleButton.types'

const ToggleButtonRoot = styled(ButtonRoot, {
  name: 'ToggleButton',
  label: 'ToggleButton',
  shouldForwardProp: toggleButtonShouldForwardProp,
})<ToggleButtonStyleProps>(...toggleButtonStyles) as unknown as ComponentType<
  Record<string, unknown>
>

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
  const resolvedColor = color ?? buttonGroup.color ?? themeDefault(theme, 'neutralColor', 'default')
  // The colour of its text and icons on a phone; the shared colours read the theme's colours alone.
  const { text } = toggleButtonColors(
    theme as unknown as Parameters<typeof toggleButtonColors>[0],
    resolvedColor,
    selected,
    alpha
  )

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
