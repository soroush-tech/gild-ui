import { useContext, type MouseEvent, type ReactNode } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { Button } from '../Button'
import { ButtonGroupItemContext, type ButtonGroupItem } from '../ButtonGroup/ButtonGroupItemContext'
import { mergeOverrides } from '../platform/overrides'
import { alpha, styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { ButtonGroupContext } from '@gild-ui/react-core/ButtonGroup/ButtonGroupContext'
import { ToggleButtonGroupContext } from '@gild-ui/react-core/ToggleButton/ToggleButtonGroupContext'
import {
  toggleButtonColors,
  toggleButtonShouldForwardProp,
} from '@gild-ui/shared/styles/ToggleButton'
import { isToggleValueSelected } from '@gild-ui/shared/styles/ToggleButtonGroup'
import type { ButtonColor } from '@gild-ui/shared/props/Button'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { ToggleButtonProps } from '@gild-ui/react-core/ToggleButton/ToggleButton/ToggleButton.types'

// The phone's ToggleButton, over the same props as the web's: an outlined `Button` with the colors of
// its state, a toggle to the screen reader (`role="togglebutton"` and `aria-checked`: a phone has no
// `aria-pressed`). A phone's text takes its color from its own element, so a label that is text is
// drawn in a text of the state's color inside the button's. The hover of the web has no phone form,
// and a selected button keeps its fill while a finger holds it.

interface StateProps {
  theme: StyleTheme
  color: ButtonColor
  isSelected: boolean
}

interface RootProps extends StateProps {
  groupItem: ButtonGroupItem | null
}

/**
 * The edge a button after the first of a group joins its neighbour by: its start edge in a row, its top
 * one in a column, drawn in `color`. The toggle's border color comes after Button's place in the group
 * and covers it, so it writes the edge again: the seam (none, as an outlined button's own border is the
 * seam), or a selected button's color, which closes its outline.
 */
const joinedEdge = (groupItem: ButtonGroupItem | null, color: string) => {
  if (groupItem === null || groupItem.position === 'first' || groupItem.position === 'only')
    return {}
  return groupItem.orientation === 'vertical'
    ? { borderTopColor: color }
    : { borderStartColor: color }
}

const ToggleButtonRoot = styled(Button, {
  name: 'ToggleButton',
  label: 'ToggleButton',
  shouldForwardProp: (prop) => toggleButtonShouldForwardProp(prop) && prop !== 'groupItem',
})<Omit<RootProps, 'theme'>>(({ theme, color, isSelected, groupItem }: RootProps) => {
  const colors = toggleButtonColors(theme, color, isSelected, alpha)
  return {
    borderColor: colors.border,
    ...(isSelected && { backgroundColor: colors.fill }),
    ...joinedEdge(groupItem, isSelected ? colors.border : 'transparent'),
  }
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
  const groupItem = useContext(ButtonGroupItemContext)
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
      groupItem={groupItem}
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
