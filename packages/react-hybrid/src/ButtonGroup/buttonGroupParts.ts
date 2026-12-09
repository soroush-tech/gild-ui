import { buttonGroupShouldForwardProp } from '@gild-ui/shared/styles/ButtonGroup'
import { space } from '@soroush.tech/styled-system'
import { BaseView } from '../base'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { buttonGroupStyles, type ButtonGroupStyleProps } from './ButtonGroup.styles'

/** The root of a group: `ButtonGroup`'s, which `ToggleButtonGroup` styles again. */
export const ButtonGroupRoot = styled(BaseView, {
  name: 'ButtonGroup',
  label: 'ButtonGroup',
  shouldForwardProp: buttonGroupShouldForwardProp,
  systemProps: systemParsers([space]),
})<ButtonGroupStyleProps>(...buttonGroupStyles)
