import { screen } from '@testing-library/react'
import { describeRoot } from '../../utils/test/describeRoot'
import { ToggleButton } from '../ToggleButton'
import { ToggleButtonGroup } from './ToggleButtonGroup'

describeRoot(
  'ToggleButtonGroup',
  (props) => (
    <ToggleButtonGroup {...props}>
      <ToggleButton value="a">A</ToggleButton>
    </ToggleButtonGroup>
  ),
  () => screen.getByRole('group')
)
