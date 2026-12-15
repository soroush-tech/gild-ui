import { painted } from '../../../vitest.react-native'
import { accordionPartCases, renderAccordionPart } from '../accordionPartCases'
import { AccordionActions } from '.'

describe('AccordionActions', () => {
  accordionPartCases('AccordionActions', AccordionActions)

  it('is a view padded at its sides with the gutters', () => {
    renderAccordionPart(AccordionActions, null)
    expect(painted('part')).toMatchObject({
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 8,
      paddingTop: 8,
      paddingLeft: 16,
    })
  })
})
