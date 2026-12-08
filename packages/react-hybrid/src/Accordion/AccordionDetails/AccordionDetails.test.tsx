import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { StyleSheet } from '../..'
import { Accordion } from '../Accordion'
import { AccordionSummary } from '../AccordionSummary'
import { AccordionDetails } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

describe('AccordionDetails', () => {
  it('is the padded body of the region, its sides only with the gutters', () => {
    renderThemed(
      <>
        <Accordion defaultExpanded>
          <AccordionSummary>Gutters</AccordionSummary>
          <AccordionDetails data-testid="details">Monday</AccordionDetails>
        </Accordion>
        <Accordion defaultExpanded hasGutters={false}>
          <AccordionSummary>None</AccordionSummary>
          <AccordionDetails data-testid="flush">Monday</AccordionDetails>
        </Accordion>
      </>
    )
    expect(platform.painted('details')).toMatchObject({
      paddingTop: 8,
      paddingBottom: 16,
      paddingLeft: 16,
      paddingRight: 16,
    })
    expect(platform.painted('flush')).toMatchObject({ paddingLeft: 0, paddingRight: 0 })
    expect(platform.textOf('details')).toBe('Monday')
  })

  it('takes a style and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      components: { AccordionDetails: { styleOverrides: { root: { marginTop: 4 } } } },
    }
    renderThemed(
      <Accordion defaultExpanded>
        <AccordionSummary>Styled</AccordionSummary>
        <AccordionDetails data-testid="details" style={faint}>
          Monday
        </AccordionDetails>
      </Accordion>,
      theme
    )
    expect(platform.painted('details')).toMatchObject({ opacity: 0.5, marginTop: 4 })
  })

  it('must be inside an Accordion', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderThemed(<AccordionDetails>Alone</AccordionDetails>)).toThrow(
      'An AccordionDetails must be inside an Accordion.'
    )
  })
})
