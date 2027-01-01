import { darkTheme } from '@gild-ui/core/theme'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { drawing } from '#root/test/drawing'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '../..'
import { animated } from '#src/animated'
import { configure } from '#src/engine'
import { Accordion } from '../Accordion'
import { AccordionSummary } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

const parts = {
  root: { 'data-testid': 'heading' },
  button: { 'data-testid': 'button' },
  content: { 'data-testid': 'content' },
  icon: { 'data-testid': 'icon' },
}

describe('AccordionSummary', () => {
  it('is a button across the width in a heading of level 3, its content and its icon apart', () => {
    renderThemed(
      <Accordion>
        <AccordionSummary slotProps={parts} aria-describedby="hint">
          Shipping
        </AccordionSummary>
      </Accordion>
    )
    // The web's heading is its tag, which holds the button; a phone's is a view told it is one.
    expect(platform.hostName('heading')).toBe(platform.select({ web: 'h3', native: 'View' }))
    expect(platform.hostProps('heading')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: { role: 'heading', 'aria-level': 3 },
      })
    )
    expect(platform.hostProps('heading')).not.toHaveProperty(
      platform.select({ web: 'role', native: 'as' })
    )
    expect(platform.hostName('button')).toBe(
      platform.select({ web: 'button', native: 'Pressable' })
    )
    expect(platform.hostProps('button')).toMatchObject({ 'aria-describedby': 'hint' })
    expect(platform.painted('button')).toMatchObject({
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: 16,
      paddingLeft: 16,
      gap: 16,
    })
    expect(platform.textOf('content')).toBe('Shipping')
    expect(platform.hostProps('icon')).toMatchObject({
      'aria-hidden': platform.select<unknown>({ web: 'true', native: true }),
    })
  })

  it('turns its icon over while open, and takes the icon it is given', () => {
    renderThemed(
      <>
        <Accordion defaultExpanded>
          <AccordionSummary slotProps={parts}>Open</AccordionSummary>
        </Accordion>
        <Accordion>
          <AccordionSummary expandIcon="+" slotProps={{ icon: { 'data-testid': 'closed-icon' } }}>
            Closed
          </AccordionSummary>
        </Accordion>
      </>
    )
    expect(platform.painted('icon').transform).toBe(
      platform.select({ web: 'rotate(180deg)', native: 'rotate(180deg)' })
    )
    expect(platform.painted('closed-icon').transform).toBe('rotate(0deg)')
    expect(platform.textOf('closed-icon')).toBe('+')
  })

  it("draws its icon in the accordion's text colour: inherited on the web, from the accordion's scope on a phone", () => {
    renderThemed(
      <Accordion textColor="secondary">
        <AccordionSummary slotProps={parts}>Shipping</AccordionSummary>
      </Accordion>
    )
    expect(platform.select({ web: undefined, native: drawing('icon')[0].props.color })).toBe(
      platform.select({ web: undefined, native: darkTheme.text.secondary })
    )
  })

  it('is off, and half opaque, in an accordion that is', () => {
    const onChange = vi.fn()
    renderThemed(
      <Accordion disabled onChange={onChange}>
        <AccordionSummary slotProps={parts}>Off</AccordionSummary>
      </Accordion>
    )
    expect(platform.hostProps('button').disabled).toBe(
      platform.select<unknown>({ web: '', native: true })
    )
    platform.select({ web: () => platform.press('button'), native: () => {} })()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('takes its heading level from the theme or the instance, a style and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      components: {
        AccordionSummary: {
          defaultProps: { headingLevel: 2 as const },
          styleOverrides: { root: { opacity: 0.4 } },
        },
      },
    }
    renderThemed(
      <>
        <Accordion>
          <AccordionSummary slotProps={parts}>Themed</AccordionSummary>
        </Accordion>
        <Accordion>
          <AccordionSummary
            headingLevel={4}
            style={faint}
            slotProps={{ root: { 'data-testid': 'own' } }}
          >
            Own
          </AccordionSummary>
        </Accordion>
      </>,
      theme
    )
    expect(
      platform.select({
        web: platform.hostName('heading'),
        native: platform.hostProps('heading')['aria-level'],
      })
    ).toBe(platform.select<unknown>({ web: 'h2', native: 2 }))
    expect(platform.painted('heading')).toMatchObject({ opacity: 0.4 })
    expect(
      platform.select({
        web: platform.hostName('own'),
        native: platform.hostProps('own')['aria-level'],
      })
    ).toBe(platform.select<unknown>({ web: 'h4', native: 4 }))
    expect(platform.painted('own')).toMatchObject({ opacity: 0.5 })
  })

  it('must be inside an Accordion', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderThemed(<AccordionSummary>Alone</AccordionSummary>)).toThrow(
      'An AccordionSummary must be inside an Accordion.'
    )
  })

  /** The motion drawn on the element of a test id: the property on the web, the whole of it on a phone. */
  const motionOf = (testId: string) =>
    platform.select({
      web: () => platform.painted(testId).transitionProperty,
      native: () => platform.painted(testId).transition,
    })()

  // On the web the icon turns by a transition; a phone's motion driver eases the same transform. Named in
  // an object style, the motion makes the icon an animated view from its first render, with no warning.
  it("turns its icon over the theme's short time, on a phone too", () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    renderThemed(
      <Accordion defaultExpanded>
        <AccordionSummary slotProps={parts}>Open</AccordionSummary>
      </Accordion>
    )
    const { short } = darkTheme.transitions.duration
    expect(motionOf('icon')).toBe(
      platform.select({ web: 'transform', native: `transform ${short}ms ease` })
    )
    expect(platform.painted('icon').transform).toBe('rotate(180deg)')
    expect(warn.mock.calls.flat().join('\n')).not.toContain(
      'no object style of the component names one'
    )
    warn.mockRestore()
  })
})
