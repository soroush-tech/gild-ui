import { screen } from '@testing-library/react'
import { describeRoot } from '../../utils/test/describeRoot'
import { AccordionGroup } from './AccordionGroup'

describeRoot(
  'AccordionGroup',
  (props) => (
    <AccordionGroup data-testid="group" {...props}>
      content
    </AccordionGroup>
  ),
  () => screen.getByTestId('group')
)
