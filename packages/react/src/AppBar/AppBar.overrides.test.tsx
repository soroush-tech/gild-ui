import { screen } from '@testing-library/react'
import { describeRoot } from '../utils/test/describeRoot'
import { AppBar } from './AppBar'

describeRoot(
  'AppBar',
  (props) => (
    <AppBar data-testid="root" {...props}>
      content
    </AppBar>
  ),
  () => screen.getByTestId('root')
)
