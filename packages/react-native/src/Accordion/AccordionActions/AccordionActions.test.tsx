import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../..'
import { ThemeProvider } from '../../ThemeProvider'
import { hostsOf, painted } from '../../../vitest.react-native'
import { Accordion, type AccordionProps } from '../Accordion'
import { AccordionSummary } from '../AccordionSummary'
import { AccordionActions } from '.'

const renderPart = (
  content: ReactNode,
  accordion: Partial<AccordionProps> = {},
  theme = darkTheme,
  part: Record<string, unknown> = {}
) =>
  render(
    <ThemeProvider theme={theme}>
      <Accordion defaultExpanded {...accordion}>
        <AccordionSummary>Title</AccordionSummary>
        <AccordionActions data-testid="part" {...part}>
          {content}
        </AccordionActions>
      </Accordion>
    </ThemeProvider>
  )

describe('AccordionActions', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}))
  afterEach(() => vi.restoreAllMocks())

  it('is a view padded at its sides with the gutters', () => {
    renderPart(null)
    expect(painted('part')).toMatchObject({
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 8,
      paddingTop: 8,
      paddingLeft: 16,
    })
  })

  it('pads nothing at its sides without gutters', () => {
    renderPart(null, { hasGutters: false })
    expect(painted('part')).toMatchObject({ paddingLeft: 0, paddingRight: 0 })
  })

  it('draws a text in a Text of the accordion color, and an element as it is', () => {
    renderPart(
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
      { AccordionActions: { styleOverrides: { root: { margin: 4 } } } }
    )
    renderPart(null, {}, themes.light, { style: sheet.own })
    expect(painted('part')).toMatchObject({ opacity: 0.5, margin: 4 })
  })

  it('needs an Accordion around it', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<AccordionActions />)).toThrow(
      'An AccordionActions must be inside an Accordion.'
    )
  })
})
