import type { ComponentType } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { StyleSheet } from '../..'
import { BaseText, BaseView } from '../../base'
import { styled } from '../../style/styled'
import { AccordionDetails } from '../AccordionDetails'
import { AccordionSummary } from '../AccordionSummary'
import { Accordion } from '.'
import type { AccordionTransitionProps } from '../../../../react/src/Accordion/Accordion/Accordion.types'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

// A text with no look of its own, which takes the accordion's.
const Words = styled(BaseText)() as unknown as ComponentType<Record<string, unknown>>
const Box = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>

const button = { button: { 'data-testid': 'button' } }

/** Whether the summary says its region is open: an attribute on the web, a prop on a phone. */
const isOpen = (testId = 'button') => String(platform.hostProps(testId)['aria-expanded']) === 'true'

// The keys of a border: one side's on the web, as jsdom computes it, the whole border's on a phone.
const width = platform.select({ web: 'borderTopWidth', native: 'borderWidth' })

describe('Accordion', () => {
  it('opens and closes its region by its summary, and says so', () => {
    const onChange = vi.fn()
    renderThemed(
      <Accordion data-testid="accordion" onChange={onChange}>
        <AccordionSummary slotProps={button}>Shipping</AccordionSummary>
        <AccordionDetails>It leaves on Monday.</AccordionDetails>
      </Accordion>
    )
    expect(isOpen()).toBe(false)
    platform.press('button')
    expect(isOpen()).toBe(true)
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), true)
    platform.press('button')
    expect(isOpen()).toBe(false)
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), false)
  })

  it('opens at first with `defaultExpanded`, and follows `isExpanded` while it is given', () => {
    const onChange = vi.fn()
    renderThemed(
      <>
        <Accordion defaultExpanded>
          <AccordionSummary slotProps={{ button: { 'data-testid': 'open' } }}>
            Open
          </AccordionSummary>
        </Accordion>
        <Accordion isExpanded={false} onChange={onChange}>
          <AccordionSummary slotProps={button}>Owned</AccordionSummary>
        </Accordion>
      </>
    )
    expect(isOpen('open')).toBe(true)
    platform.press('button')
    expect(onChange).toHaveBeenCalledWith(expect.anything(), true)
    expect(isOpen()).toBe(false)
  })

  it('is a surface of the theme with a thin border, its region named by its summary', () => {
    renderThemed(
      <Accordion
        data-testid="accordion"
        defaultExpanded
        slotProps={{ region: { 'data-testid': 'region' } }}
      >
        <AccordionSummary slotProps={button}>Shipping</AccordionSummary>
        <AccordionDetails>Monday</AccordionDetails>
      </Accordion>
    )
    expect(platform.painted('accordion')).toMatchObject({
      overflow: 'hidden',
      backgroundColor: darkTheme.background.paper.toLowerCase(),
      [width]: 1,
      borderRadius: 0,
    })
    const region = platform.hostProps('region')
    expect(region).toMatchObject({ role: 'region' })
    expect(region['aria-labelledby']).toBe(platform.hostProps('button').id)
    expect(platform.hostProps('button')['aria-controls']).toBe(region.id)
    expect(platform.textOf('region')).toBe('Monday')
  })

  it('draws its text in its text colour, the theme default, or the one it is given', () => {
    renderThemed(
      <>
        <Accordion data-testid="initial" defaultExpanded>
          <AccordionSummary>Initial</AccordionSummary>
          <Words data-testid="initial-words">Initial</Words>
        </Accordion>
        <Accordion data-testid="secondary" defaultExpanded textColor="secondary">
          <AccordionSummary>Secondary</AccordionSummary>
          <Words data-testid="secondary-words">Secondary</Words>
        </Accordion>
      </>
    )
    const colourOf = (root: string) =>
      platform.painted(platform.select({ web: root, native: `${root}-words` })).color
    expect(colourOf('initial')).toBe(darkTheme.text.initial.toLowerCase())
    expect(colourOf('secondary')).toBe(darkTheme.text.secondary.toLowerCase())
  })

  it('takes the transition it is given', () => {
    function Shown({ isShown, children }: AccordionTransitionProps) {
      return isShown ? <Box data-testid="shown">{children}</Box> : null
    }
    renderThemed(
      <Accordion transition={Shown} defaultExpanded>
        <AccordionSummary>Summary</AccordionSummary>
        Region
      </Accordion>
    )
    expect(platform.textOf('shown')).toBe('Region')
  })

  it('takes its defaults, the space props, a style and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      components: {
        Accordion: {
          defaultProps: { bg: 'default' as const, borderRadius: 'md' as const, hasGutters: false },
          styleOverrides: { root: { opacity: 0.4 } },
        },
      },
    }
    renderThemed(
      <>
        <Accordion data-testid="accordion" m={1} style={faint}>
          <AccordionSummary slotProps={button}>Spaced</AccordionSummary>
        </Accordion>
        <Accordion data-testid="themed">
          <AccordionSummary>Themed</AccordionSummary>
        </Accordion>
      </>,
      theme
    )
    expect(platform.painted('accordion')).toMatchObject({
      margin: 8,
      opacity: 0.5,
      borderRadius: 8,
      backgroundColor: darkTheme.background.default.toLowerCase(),
    })
    expect(platform.painted('button')).toMatchObject({ paddingLeft: 0 })
    expect(platform.painted('themed')).toMatchObject({ opacity: 0.4 })
    expect(platform.hostProps('accordion')).not.toHaveProperty('bg')
  })
})
