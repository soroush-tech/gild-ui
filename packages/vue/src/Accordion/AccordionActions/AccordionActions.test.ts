import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { mountThemed, rulesOf } from '../../testing/css'
import {
  accordionPart as root,
  expectAccordionPartAttributes,
  mountAccordionPart,
} from '../../testing/accordionPart'
import { AccordionActions } from './AccordionActions'
import type { Theme } from '@gild-ui/shared/theme/themes'

const mount = (accordion = {}, theme?: Theme) =>
  mountAccordionPart(AccordionActions, {}, accordion, theme)

describe('AccordionActions', () => {
  it('holds its buttons at the end of a row, with a class, a style and attributes', () => {
    expectAccordionPartAttributes(AccordionActions)
    const rules = rulesOf(root())
    expect(rules).toContain('justify-content:flex-end')
    expect(rules).toContain('padding:var(--gild-space-1) var(--gild-space-2)')
  })

  it('pads at the sides, and not without gutters', () => {
    mount({ hasGutters: false })
    expect(rulesOf(root())).toContain('padding:var(--gild-space-1) 0')
  })

  it('styles its root from styleOverrides', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { AccordionActions: { styleOverrides: { root: { opacity: 0.5 } } } }
    )
    mount({}, themes.light)
    expect(rulesOf(root())).toContain('opacity:0.5')
  })

  it('needs an Accordion around it', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mountThemed(() => h(AccordionActions))).toThrow(
      'An AccordionActions must be inside an Accordion.'
    )
    vi.restoreAllMocks()
  })
})
