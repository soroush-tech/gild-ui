import { act, render } from '@testing-library/react'
import { AccessibilityInfo } from 'react-native'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../..'
import { ThemeProvider } from '#src/ThemeProvider'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Accordion } from '../Accordion'
import type { AccordionProps } from '../Accordion'
import { configureWithMotion } from '#src/transition/describeTransition'
import { AccordionSummary, type AccordionSummaryProps } from '.'

const slots = {
  root: { 'data-testid': 'heading' },
  content: { 'data-testid': 'content' },
  icon: { 'data-testid': 'icon' },
}

const renderSummary = (
  props: Partial<AccordionSummaryProps> = {},
  accordion: Partial<AccordionProps> = {},
  theme = darkTheme
) =>
  render(
    <ThemeProvider theme={theme}>
      <Accordion {...accordion}>
        <AccordionSummary data-testid="summary" slotProps={slots} {...props}>
          Title
        </AccordionSummary>
      </Accordion>
    </ThemeProvider>
  )

describe('AccordionSummary', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}))
  afterEach(() => vi.restoreAllMocks())

  it('is a platform Pressable in a heading, saying what it is given in the text of the accordion', () => {
    renderSummary()
    expect(hostProps('heading')).toMatchObject({ role: 'heading' })
    expect(document.querySelector('[data-testid="summary"]')!.getAttribute('data-host')).toBe(
      'Pressable'
    )
    expect(painted('summary')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 16,
      paddingLeft: 16,
    })
    expect(hostProps('content').children).toBe('Title')
    expect(painted('content')).toMatchObject({ flex: 1, color: darkTheme.text.initial })
  })

  it('takes the text color of its accordion, and no side padding without gutters', () => {
    renderSummary({}, { textColor: 'secondary', hasGutters: false })
    expect(painted('content').color).toBe(darkTheme.text.secondary)
    expect(painted('summary')).toMatchObject({ paddingLeft: 0, paddingRight: 0 })
  })

  it('draws an icon hidden from the screen reader, turned over while open, or the one it is given', () => {
    renderSummary()
    expect(hostProps('icon')['aria-hidden']).toBe(true)
    expect(painted('icon').transform).toBe('rotate(0deg)')
    act(() => call('summary', 'onPress', {}))
    expect(painted('icon').transform).toBe('rotate(180deg)')
    renderSummary({ expandIcon: <span data-testid="own">+</span> })
    expect(document.querySelector('[data-testid="own"]')).not.toBeNull()
  })

  // The web turns the icon over the theme's short time; a phone did at once. The motion driver eases the
  // transform now, and the system's ask for less motion drops the transition.
  describe('with the motion driver', () => {
    beforeEach(configureWithMotion)
    afterEach(() => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(false)
    })

    it("turns its icon over the theme's short time, as the web does", () => {
      renderSummary()
      expect(painted('icon').transition).toBe(
        `transform ${darkTheme.transitions.duration.short}ms ease`
      )
      act(() => call('summary', 'onPress', {}))
      expect(painted('icon').transform).toBe('rotate(180deg)')
    })

    it('turns it at once for a user who asked for less motion', async () => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true)
      renderSummary()
      await act(async () => {})
      expect(painted('icon').transition).toBeUndefined()
    })
  })

  it('says whether it is open, and takes its attributes on the button, its own winning', () => {
    renderSummary({ 'aria-expanded': true, 'aria-label': 'Shipping' } as AccordionSummaryProps)
    expect(hostProps('summary')).toMatchObject({ 'aria-expanded': false, 'aria-label': 'Shipping' })
  })

  it('is off with its accordion', () => {
    renderSummary({}, { disabled: true })
    expect(hostProps('summary').disabled).toBe(true)
  })

  it('takes the level of its heading from its props, or the theme, and a style on the heading', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderSummary({ headingLevel: 2, style: sheet.own })
    expect(painted('heading').opacity).toBe(0.5)
    const themes = defineThemes(
      { light: darkTheme },
      {
        AccordionSummary: {
          defaultProps: { headingLevel: 4 },
          styleOverrides: { button: { opacity: 0.25 }, content: { opacity: 0.75 } },
        },
      }
    )
    renderSummary({}, {}, themes.light)
    expect(painted('summary').opacity).toBe(0.25)
    expect(painted('content').opacity).toBe(0.75)
  })

  it('needs an Accordion around it', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<AccordionSummary>Title</AccordionSummary>)).toThrow(
      'An AccordionSummary must be inside an Accordion.'
    )
    expect(hostsOf('Pressable')).toEqual([])
  })
})
