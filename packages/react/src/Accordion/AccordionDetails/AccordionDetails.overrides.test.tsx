import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { rootCases } from '../../utils/test/rootCases'
import { Accordion } from '../Accordion'
import { AccordionSummary } from '../AccordionSummary'
import { AccordionDetails } from './AccordionDetails'

describe('AccordionDetails overrides', () => {
  it.each(
    rootCases(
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
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})
