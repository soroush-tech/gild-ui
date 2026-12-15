import { render, type RenderResult } from '@testing-library/react'
import type { ComponentType, ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { hostsOf, painted } from '../../vitest.react-native'
import { Accordion, type AccordionProps } from './Accordion'
import { AccordionSummary } from './AccordionSummary'

type Part = ComponentType<{ children?: ReactNode } & Record<string, unknown>>

/** Draws `Part` (`data-testid="part"`) with `content` in an open accordion. */
export const renderAccordionPart = (
  Part: Part,
  content: ReactNode,
  accordion: Partial<AccordionProps> = {},
  theme = darkTheme,
  part: Record<string, unknown> = {}
): RenderResult =>
  render(
    <ThemeProvider theme={theme}>
      <Accordion defaultExpanded {...accordion}>
        <AccordionSummary>Title</AccordionSummary>
        <Part data-testid="part" {...part}>
          {content}
        </Part>
      </Accordion>
    </ThemeProvider>
  )

/**
 * The cases the parts under an accordion's summary share, for the `describe` of their tests: the
 * gutters, the text, the style and the accordion they need.
 */
export function accordionPartCases(name: 'AccordionActions' | 'AccordionDetails', Part: Part) {
  it('pads nothing at its sides without gutters', () => {
    renderAccordionPart(Part, null, { hasGutters: false })
    expect(painted('part')).toMatchObject({ paddingLeft: 0, paddingRight: 0 })
  })

  it('draws a text in a Text of the accordion color, and an element as it is', () => {
    renderAccordionPart(
      Part,
      [
        'Words',
        <span key="own" data-testid="own">
          Own
        </span>,
      ],
      { textColor: 'secondary' }
    )
    const text = hostsOf('Text').find((props) => props.children === 'Words')!
    expect(painted(text).color).toBe(darkTheme.text.secondary)
    expect(document.querySelector('[data-testid="own"]')).not.toBeNull()
  })

  it('takes a style, and the theme styleOverrides', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { [name]: { styleOverrides: { root: { margin: 4 } } } }
    )
    renderAccordionPart(Part, null, {}, themes.light, { style: sheet.own })
    expect(painted('part')).toMatchObject({ opacity: 0.5, margin: 4 })
  })

  it('needs an Accordion around it', () => {
    expect(() => render(<Part />)).toThrow(`An ${name} must be inside an Accordion.`)
  })
}
