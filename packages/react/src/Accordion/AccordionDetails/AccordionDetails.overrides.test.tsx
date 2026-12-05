import { screen } from '@testing-library/react'
import { describeRoot } from '../../utils/test/describeRoot'
import { Accordion } from '../Accordion'
import { AccordionSummary } from '../AccordionSummary'
import { AccordionDetails } from './AccordionDetails'

describeRoot(
  'AccordionDetails',
  (props) => (
    <Accordion>
      <AccordionSummary>Title</AccordionSummary>
      <AccordionDetails data-testid="details" {...props}>
        Body
      </AccordionDetails>
    </Accordion>
  ),
  () => screen.getByTestId('details')
)
