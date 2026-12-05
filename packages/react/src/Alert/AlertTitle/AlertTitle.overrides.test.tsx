import { screen } from '@testing-library/react'
import { describeRoot } from '../../utils/test/describeRoot'
import { AlertTitle } from './AlertTitle'

describeRoot(
  'AlertTitle',
  (props) => (
    <AlertTitle data-testid="title" {...props}>
      Title
    </AlertTitle>
  ),
  () => screen.getByTestId('title')
)
