import { screen } from '@testing-library/react'
import { describeRoot } from '../../utils/test/describeRoot'
import { ToggleButton } from './ToggleButton'

describeRoot(
  'ToggleButton',
  (props) => (
    <ToggleButton value="a" {...props}>
      A
    </ToggleButton>
  ),
  () => screen.getByRole('button')
)
