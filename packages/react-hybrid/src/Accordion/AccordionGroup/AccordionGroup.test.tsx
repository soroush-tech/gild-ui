import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { StyleSheet } from '../..'
import { Accordion } from '../Accordion'
import { AccordionSummary } from '../AccordionSummary'
import { AccordionGroup } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

const summary = (testId: string) => ({ button: { 'data-testid': testId } })

/** Whether the summary says its region is open: an attribute on the web, a prop on a phone. */
const isOpen = (testId: string) => String(platform.hostProps(testId)['aria-expanded']) === 'true'

/** The test id of the element the keyboard's focus is on: none on a phone, whose focus is the screen reader's. */
const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined

describe('AccordionGroup', () => {
  it('is a column with a gap, keeping one open at a time with `isExclusive`', () => {
    renderThemed(
      <AccordionGroup data-testid="group" isExclusive>
        <Accordion>
          <AccordionSummary slotProps={summary('one')}>One</AccordionSummary>
        </Accordion>
        <Accordion>
          <AccordionSummary slotProps={summary('two')}>Two</AccordionSummary>
        </Accordion>
        <Accordion isExpanded>
          <AccordionSummary slotProps={summary('owned')}>Owned</AccordionSummary>
        </Accordion>
      </AccordionGroup>
    )
    expect(platform.painted('group')).toMatchObject({
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    })
    platform.press('one')
    expect([isOpen('one'), isOpen('two'), isOpen('owned')]).toEqual([true, false, true])
    platform.press('two')
    expect([isOpen('one'), isOpen('two'), isOpen('owned')]).toEqual([false, true, true])
    platform.press('two')
    expect([isOpen('one'), isOpen('two')]).toEqual([false, false])
  })

  it('joins attached accordions into one block: one border at each joint, the corners that meet square', () => {
    renderThemed(
      <AccordionGroup data-testid="group" variant="attached">
        {['first', 'middle', 'last'].map((place) => (
          <Accordion key={place} data-testid={place} borderRadius="md">
            <AccordionSummary>{place}</AccordionSummary>
          </Accordion>
        ))}
      </AccordionGroup>
    )
    expect(platform.painted('group')).toMatchObject({ gap: 0 })
    // What the joints leave is the accordion's own: one side's on the web, as jsdom computes it, the
    // whole border's and corners' on a phone.
    const own = (side: string) =>
      platform.select({ web: side, native: side.replace(/Top|Bottom|Left|Right/g, '') })
    expect(platform.painted('first')).toMatchObject({
      [own('borderTopWidth')]: 1,
      [own('borderTopLeftRadius')]: 8,
      borderBottomLeftRadius: 0,
    })
    expect(platform.painted('middle')).toMatchObject({
      borderTopWidth: 0,
      borderTopLeftRadius: 0,
      borderBottomLeftRadius: 0,
    })
    expect(platform.painted('last')).toMatchObject({
      borderTopWidth: 0,
      borderTopLeftRadius: 0,
      [own('borderBottomRightRadius')]: 8,
    })
  })

  it('moves between the summaries by the arrows, Home and End on the web, skipping one that is off', () => {
    renderThemed(
      <AccordionGroup>
        <Accordion>
          <AccordionSummary slotProps={summary('one')}>One</AccordionSummary>
        </Accordion>
        <Accordion disabled>
          <AccordionSummary slotProps={summary('off')}>Off</AccordionSummary>
        </Accordion>
        <Accordion>
          <AccordionSummary slotProps={summary('three')}>Three</AccordionSummary>
        </Accordion>
      </AccordionGroup>
    )
    const onWeb = (testId: string) => platform.select({ web: testId, native: undefined })
    platform.focus('one')
    platform.key('one', 'ArrowDown')
    expect(focused()).toBe(onWeb('three'))
    platform.key('three', 'ArrowDown')
    expect(focused()).toBe(onWeb('one'))
    platform.key('one', 'End')
    expect(focused()).toBe(onWeb('three'))
  })

  it('takes its defaults, the space props, a style and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      components: {
        AccordionGroup: {
          defaultProps: { variant: 'attached' as const },
          styleOverrides: { root: { opacity: 0.4 } },
        },
      },
    }
    renderThemed(
      <AccordionGroup data-testid="group" m={1} style={faint}>
        <Accordion>
          <AccordionSummary>One</AccordionSummary>
        </Accordion>
      </AccordionGroup>,
      theme
    )
    expect(platform.painted('group')).toMatchObject({ margin: 8, opacity: 0.5, gap: 0 })
    expect(platform.hostProps('group')).not.toHaveProperty('variant')
  })
})
