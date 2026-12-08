import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { StyleSheet } from '../..'
import { Accordion } from '../Accordion'
import { AccordionSummary } from '../AccordionSummary'
import { AccordionActions } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

describe('AccordionActions', () => {
  it('is a row at the end of the region, its sides padded only with the gutters', () => {
    renderThemed(
      <>
        <Accordion defaultExpanded>
          <AccordionSummary>Gutters</AccordionSummary>
          <AccordionActions data-testid="actions">Track</AccordionActions>
        </Accordion>
        <Accordion defaultExpanded hasGutters={false}>
          <AccordionSummary>None</AccordionSummary>
          <AccordionActions data-testid="flush">Track</AccordionActions>
        </Accordion>
      </>
    )
    expect(platform.painted('actions')).toMatchObject({
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 8,
      paddingTop: 8,
      paddingLeft: 16,
    })
    expect(platform.painted('flush')).toMatchObject({ paddingLeft: 0, paddingRight: 0 })
    expect(platform.textOf('actions')).toBe('Track')
  })

  it('takes a style and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      components: { AccordionActions: { styleOverrides: { root: { marginTop: 4 } } } },
    }
    renderThemed(
      <Accordion defaultExpanded>
        <AccordionSummary>Styled</AccordionSummary>
        <AccordionActions data-testid="actions" style={faint}>
          Track
        </AccordionActions>
      </Accordion>,
      theme
    )
    expect(platform.painted('actions')).toMatchObject({ opacity: 0.5, marginTop: 4 })
  })

  it('must be inside an Accordion', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderThemed(<AccordionActions>Alone</AccordionActions>)).toThrow(
      'An AccordionActions must be inside an Accordion.'
    )
  })
})
