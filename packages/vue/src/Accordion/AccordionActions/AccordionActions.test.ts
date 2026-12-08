import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../..'
import { mountThemed, rulesOf } from '../../testing/css'
import { Accordion } from '../Accordion'
import { AccordionSummary } from '../AccordionSummary'
import { AccordionActions } from './AccordionActions'
import type { Theme } from '@gild-ui/shared/theme/themes'

const root = () => document.querySelector<HTMLElement>('[data-testid="part"]')!

const mount = (props: Record<string, unknown> = {}, accordion = {}, theme?: Theme) =>
  mountThemed(
    () =>
      h(Accordion, { defaultExpanded: true, ...accordion }, () => [
        h(AccordionSummary, () => 'Title'),
        h(AccordionActions, { 'data-testid': 'part', ...props }, () => 'Content'),
      ]),
    theme
  )

describe('AccordionActions', () => {
  it('holds its buttons at the end of a row, with a class, a style and attributes', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    mount({ class: 'own', style: sheet.own, id: 'p' })
    expect(root().textContent).toBe('Content')
    expect(root().id).toBe('p')
    expect(root().classList).toContain('own')
    expect(rulesOf(root())).toContain('color:red')
    expect(root().hasAttribute('hasgutters')).toBe(false)
    const rules = rulesOf(root())
    expect(rules).toContain('justify-content:flex-end')
    expect(rules).toContain('padding:var(--gild-space-1) var(--gild-space-2)')
  })

  it('pads at the sides, and not without gutters', () => {
    mount({}, { hasGutters: false })
    expect(rulesOf(root())).toContain('padding:var(--gild-space-1) 0')
  })

  it('styles its root from styleOverrides', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { AccordionActions: { styleOverrides: { root: { opacity: 0.5 } } } }
    )
    mount({}, {}, themes.light)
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
