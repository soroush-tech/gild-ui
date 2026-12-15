import { useContext, type MouseEvent, type ReactNode } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { Button } from '../Button'
import { mergeOverrides } from '../platform/overrides'
import { alpha, styled } from '../../../react/src/style/styled'
import { useTheme } from '../../../react/src/styleEngine'
import { ButtonGroupContext } from '../../../react/src/ButtonGroup/ButtonGroupContext'
import { ToggleButtonGroupContext } from '../../../react/src/ToggleButton/ToggleButtonGroupContext'
import {
  toggleButtonColors,
  toggleButtonShouldForwardProp,
} from '@gild-ui/shared/styles/ToggleButton'
import { isToggleValueSelected } from '@gild-ui/shared/styles/ToggleButtonGroup'
import type { ButtonColor } from '@gild-ui/shared/props/Button'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { ToggleButtonProps } from '../../../react/src/ToggleButton/ToggleButton/ToggleButton.types'

// The phone's ToggleButton, over the same props as the web's: an outlined `Button` with the colors of
// its state, a toggle to the screen reader (`role="togglebutton"` and `aria-checked`: a phone has no
// `aria-pressed`). A phone's text takes its color from its own element, so a label that is text is
// drawn in a text of the state's color inside the button's. In a group, a selected button draws its
// start (or top) edge in its color too, where the group draws the seam. The hover of the web has no
// phone form, and a selected button keeps its fill while a finger holds it.

interface StateProps {
  theme: StyleTheme
  color: ButtonColor
  isSelected: boolean
}

const ToggleButtonRoot = styled(Button, {
  name: 'ToggleButton',
  label: 'ToggleButton',
  shouldForwardProp: toggleButtonShouldForwardProp,
})<Omit<StateProps, 'theme'>>(({ theme, color, isSelected }: StateProps) => {
  const colors = toggleButtonColors(theme, color, isSelected, alpha)
  return isSelected
    ? {
        backgroundColor: colors.fill,
        borderColor: colors.border,
        borderStartColor: colors.border,
        borderTopColor: colors.border,
      }
    : { borderColor: colors.border }
})

const ToggleButtonText = styled('span', {
  label: 'ToggleButtonText',
  shouldForwardProp: (prop) => prop !== 'isSelected' && prop !== 'color',
})<Omit<StateProps, 'theme'>>(({ theme, color, isSelected }: StateProps) => ({
  color: toggleButtonColors(theme, color, isSelected, alpha).text,
}))

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number'

export function ToggleButton({
  value,
  isSelected,
  color,
  onChange,
  onClick,
  type = 'button',
  children,
  style,
  className,
  ...rest
}: Readonly<ToggleButtonProps>) {
  const group = useContext(ToggleButtonGroupContext)
  // Size / disabled / fullWidth are resolved by Button itself; color is resolved here too because the
  // selected-state styles need it. Explicit props win.
  const buttonGroup = useContext(ButtonGroupContext)
  const theme = useTheme()
  const selected = isSelected ?? isToggleValueSelected(value, group.value)
  const resolvedColor = color ?? buttonGroup.color ?? themeDefault(theme, 'neutralColor', 'default')

  return (
    <ToggleButtonRoot
      type={type}
      variant="outlined"
      role="togglebutton"
      isSelected={selected}
      color={resolvedColor}
      aria-checked={selected}
      {...rest}
      {...mergeOverrides({ style, className })}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        group.onToggle?.(value)
        onChange?.(value)
      }}
    >
      {isText(children) ? (
        <ToggleButtonText color={resolvedColor} isSelected={selected}>
          {children}
        </ToggleButtonText>
      ) : (
        children
      )}
    </ToggleButtonRoot>
  )
}
