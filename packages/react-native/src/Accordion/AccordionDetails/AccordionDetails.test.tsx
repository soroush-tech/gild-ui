import { painted } from '../../../vitest.react-native'
import { accordionPartCases, renderAccordionPart } from '../accordionPartCases'
import { AccordionDetails } from '.'

describe('AccordionDetails', () => {
  accordionPartCases('AccordionDetails', AccordionDetails)

  it('is a view padded at its sides with the gutters', () => {
    renderAccordionPart(AccordionDetails, null)
    expect(painted('part')).toMatchObject({
      paddingTop: 8,
      paddingBottom: 16,
      paddingLeft: 16,
      paddingRight: 16,
    })
  })
})
