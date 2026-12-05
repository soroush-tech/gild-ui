import { screen } from '@testing-library/react'
import { describeRoot } from '../../utils/test/describeRoot'
import { NavTree } from './NavTree'

describeRoot(
  'NavTree',
  (props) => <NavTree data-testid="root" {...props} />,
  () => screen.getByTestId('root')
)
