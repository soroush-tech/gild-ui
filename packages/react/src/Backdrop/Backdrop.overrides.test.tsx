import { screen } from '@testing-library/react'
import { describeRoot } from '../utils/test/describeRoot'
import { Backdrop } from './Backdrop'

describeRoot(
  'Backdrop',
  (props) => <Backdrop data-testid="root" {...props} />,
  () => screen.getByTestId('root')
)
