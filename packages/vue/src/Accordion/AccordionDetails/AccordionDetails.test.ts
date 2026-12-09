import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { mountThemed, rulesOf } from '../../testing/css'
import {
  accordionPart as root,
  expectAccordionPartAttributes,
  mountAccordionPart,
} from '../../testing/accordionPart'
import { AccordionDetails } from './AccordionDetails'
import type { Theme } from '@gild-ui/shared/theme/themes'

const mount = (accordion = {}, theme?: Theme) =>
  mountAccordionPart(AccordionDetails, {}, accordion, theme)

describe('AccordionDetails', () => {
  it('holds what the accordion opens, padded, with a class, a style and attributes', () => {
    expectAccordionPartAttributes(AccordionDetails)
    expect(rulesOf(root())).toContain(
      'padding:var(--gild-space-1) var(--gild-space-2) var(--gild-space-2)'
    )
  })

  it('pads at the sides, and not without gutters', () => {
    mount({ hasGutters: false })
    expect(rulesOf(root())).toContain('padding:var(--gild-space-1) 0 var(--gild-space-2)')
  })

  it('styles its root from styleOverrides', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { AccordionDetails: { styleOverrides: { root: { opacity: 0.5 } } } }
    )
    mount({}, themes.light)
    expect(rulesOf(root())).toContain('opacity:0.5')
  })

  it('needs an Accordion around it', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mountThemed(() => h(AccordionDetails))).toThrow(
      'An AccordionDetails must be inside an Accordion.'
    )
    vi.restoreAllMocks()
  })
})
