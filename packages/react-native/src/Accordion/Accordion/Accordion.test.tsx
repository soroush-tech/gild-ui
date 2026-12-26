import { act, render } from '@testing-library/react'
import { useState, type ReactNode } from 'react'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../..'
import { ThemeProvider } from '#src/ThemeProvider'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import type { AccordionProps, AccordionTransitionProps } from '.'
import { AccordionDetails } from '../AccordionDetails'
import { AccordionSummary } from '../AccordionSummary'
import { Accordion } from '.'

const renderThemed = (ui: ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const regionSlot = { region: { 'data-testid': 'region' } }
const view = (props: Partial<AccordionProps> = {}) => (
  <Accordion data-testid="accordion" slotProps={regionSlot} {...props}>
    <AccordionSummary data-testid="summary">Title</AccordionSummary>
    <AccordionDetails data-testid="details">Body</AccordionDetails>
  </Accordion>
)

const press = () => act(() => call('summary', 'onPress', { type: 'press' }))
const expanded = () => hostProps('summary')['aria-expanded']

describe('Accordion', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('is a button in a heading, and a region it names, closed in a Collapse at first', () => {
    const { container } = renderThemed(view())
    const summary = hostProps('summary')
    const region = hostProps('region')
    expect(summary.role).toBe('button')
    expect(region.role).toBe('region')
    expect(region['aria-labelledby']).toBe(summary.id)
    expect(summary.id).toMatch(/-summary$/)
    expect(region.id).toMatch(/-region$/)
    expect(expanded()).toBe(false)
    expect(container.textContent).toBe('TitleBody')
    // The region sits in the Collapse, closed: hidden from touch and the screen reader.
    expect(hostsOf('View').some((props) => props['aria-hidden'] === true)).toBe(true)
  })

  it('opens and closes as the summary is pressed, and says so', () => {
    const onChange = vi.fn()
    renderThemed(view({ onChange }))
    press()
    expect(expanded()).toBe(true)
    expect(onChange).toHaveBeenLastCalledWith({ type: 'press' }, true)
    press()
    expect(expanded()).toBe(false)
    expect(onChange).toHaveBeenLastCalledWith({ type: 'press' }, false)
  })

  // The region opens through Collapse: on a phone its root cuts off by scrolling, so the layout engine
  // lays the region out at its own height (under a root that does not scroll it would be 0, and the
  // accordion would never open), and the root opens to that height.
  it('opens its region to the height it is laid out at, in a Collapse that cuts off by scrolling', () => {
    renderThemed(view())
    // The root as it was rendered last: each render of a view is recorded.
    const collapseRoot = () =>
      hostsOf('View')
        .map(painted)
        .findLast((style) => style.overflow === 'scroll')
    expect(collapseRoot()).toMatchObject({ height: 0 })
    press()
    // Collapse starts to open at the next frame.
    act(() => vi.advanceTimersByTime(0))
    const wrapper = hostsOf('View').findLast((props) => props.onLayout !== undefined)!
    act(() =>
      call(wrapper, 'onLayout', { nativeEvent: { layout: { x: 0, y: 0, width: 200, height: 64 } } })
    )
    expect(collapseRoot()).toMatchObject({ height: 64 })
  })

  it('is open at once with defaultExpanded', () => {
    renderThemed(view({ defaultExpanded: true }))
    expect(expanded()).toBe(true)
  })

  it("is the owner's with isExpanded, and works for an owner that keeps the state", () => {
    const onChange = vi.fn()
    const { rerender } = renderThemed(view({ isExpanded: false, onChange }))
    press()
    expect(onChange).toHaveBeenCalledWith({ type: 'press' }, true)
    expect(expanded()).toBe(false)
    rerender(<ThemeProvider theme={darkTheme}>{view({ isExpanded: true })}</ThemeProvider>)
    expect(expanded()).toBe(true)
    function Owned() {
      const [isExpanded, setIsExpanded] = useState(false)
      return view({ isExpanded, onChange: (_event, next) => setIsExpanded(next) })
    }
    renderThemed(<Owned />)
    press()
    expect(expanded()).toBe(true)
  })

  it('stays as it is when disabled, its summary off', () => {
    renderThemed(view({ disabled: true }))
    expect(hostProps('summary').disabled).toBe(true)
  })

  it('opens and closes the region by the transition it is given', () => {
    function Instant({ isShown, children }: AccordionTransitionProps) {
      return isShown ? <>{children}</> : null
    }
    const { container } = renderThemed(view({ transition: Instant }))
    expect(container.querySelector('[data-testid="region"]')).toBeNull()
    press()
    expect(container.querySelector('[data-testid="region"]')).not.toBeNull()
  })

  describe('surface', () => {
    it('is square, on the paper, with a thin border, by default', () => {
      renderThemed(view())
      expect(painted('accordion')).toMatchObject({
        overflow: 'hidden',
        backgroundColor: darkTheme.background.paper,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: darkTheme.border.default,
        borderRadius: 0,
      })
    })

    it('takes a radius, a background and a text color of its own, or the theme`s', () => {
      renderThemed(view({ borderRadius: 'md', bg: 'default', textColor: 'secondary' }))
      expect(painted('accordion')).toMatchObject({
        borderRadius: 8,
        backgroundColor: darkTheme.background.default,
      })
      const themes = defineThemes(
        { light: darkTheme },
        { Accordion: { defaultProps: { bg: 'default', borderRadius: 'md', hasGutters: false } } }
      )
      renderThemed(<Accordion data-testid="themed">{null}</Accordion>, themes.light)
      expect(painted('themed')).toMatchObject({
        borderRadius: 8,
        backgroundColor: darkTheme.background.default,
      })
      renderThemed(
        <Accordion data-testid="rounded">{null}</Accordion>,
        createTheme(darkTheme, { defaults: { surfaceRadius: 'md' } })
      )
      expect(painted('rounded').borderRadius).toBe(8)
    })

    it('styles the root and the region from styleOverrides', () => {
      const themes = defineThemes(
        { light: darkTheme },
        { Accordion: { styleOverrides: { root: { opacity: 0.5 }, region: { opacity: 0.25 } } } }
      )
      renderThemed(view({ defaultExpanded: true }), themes.light)
      expect(painted('accordion').opacity).toBe(0.5)
      expect(painted('region').opacity).toBe(0.25)
    })
  })

  it('takes space props and a style on its root', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(view({ m: 2, style: sheet.own, className: 'ignored' }))
    expect(painted('accordion')).toMatchObject({ margin: 16, opacity: 0.5 })
    expect(hostProps('accordion')).not.toHaveProperty('className')
  })
})
