import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '../..'
import { mountThemed, rulesOf } from '../../testing/css'
import { Accordion } from '../Accordion'
import { AccordionSummary } from './AccordionSummary'
import type { Theme } from '@gild-ui/shared/theme/themes'

const button = () => document.querySelector<HTMLButtonElement>('button')!
const iconBox = () => button().children[1] as HTMLElement

const mount = (
  props: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = {},
  accordion: Record<string, unknown> = {},
  theme?: Theme
) =>
  mountThemed(
    () =>
      h(Accordion, accordion, () =>
        h(AccordionSummary, props, { default: () => 'Title', ...slots })
      ),
    theme
  )

describe('AccordionSummary', () => {
  it('is a button in a heading of the third level, saying what it is given', () => {
    mount()
    expect(button().parentElement!.tagName).toBe('H3')
    expect(button().type).toBe('button')
    expect(button().hasAttribute('data-accordion-summary')).toBe(true)
    expect(button().children[0].textContent).toBe('Title')
    expect(rulesOf(button().children[0])).toContain('flex:1')
    expect(rulesOf(button().parentElement!)).toContain('margin:0')
  })

  it('takes the level of its heading from its props, or the theme', () => {
    mount({ headingLevel: 2 })
    expect(button().parentElement!.tagName).toBe('H2')
    document.body.innerHTML = ''
    const themes = defineThemes({ light: darkTheme }, {
      AccordionSummary: { defaultProps: { headingLevel: 4 } },
    } satisfies ThemeComponents)
    mount({}, {}, {}, themes.light)
    expect(button().parentElement!.tagName).toBe('H4')
  })

  it('draws an icon that is hidden from assistive technology, or the one it is given', () => {
    mount()
    expect(iconBox().getAttribute('aria-hidden')).toBe('true')
    expect(iconBox().querySelector('svg')).not.toBeNull()
    document.body.innerHTML = ''
    mount({}, { expandIcon: () => h('i', 'own') })
    expect(iconBox().innerHTML).toBe('<i>own</i>')
  })

  it('turns its icon over as it opens', () => {
    mount({}, {}, { defaultExpanded: true })
    expect(rulesOf(iconBox())).toContain('transform:rotate(180deg)')
    document.body.innerHTML = ''
    mount()
    expect(rulesOf(iconBox())).toContain('transform:none')
  })

  it('takes a class on its heading, and its attributes and listeners on its button', () => {
    const onFocus = vi.fn()
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    mount({ class: 'own', style: sheet.own, 'data-testid': 'summary', onFocus })
    const heading = button().parentElement!
    expect(heading.classList).toContain('own')
    expect(rulesOf(heading)).toContain('color:red')
    expect(button().getAttribute('data-testid')).toBe('summary')
    expect(button().classList).not.toContain('own')
    button().dispatchEvent(new FocusEvent('focus'))
    expect(onFocus).toHaveBeenCalledOnce()
  })

  it('keeps its own aria-expanded and aria-controls over the ones it is given', () => {
    mount({ 'aria-expanded': 'true', 'aria-controls': 'other' })
    expect(button().getAttribute('aria-expanded')).toBe('false')
    expect(button().getAttribute('aria-controls')).toMatch(/-region$/)
  })

  it('styles each slot from styleOverrides and slotProps', () => {
    const themes = defineThemes({ light: darkTheme }, {
      AccordionSummary: {
        styleOverrides: {
          root: { opacity: 0.5 },
          button: { color: 'red' },
          content: { color: 'blue' },
          icon: { color: 'green' },
        },
      },
    } satisfies ThemeComponents)
    mount(
      {
        slotProps: {
          button: { 'data-part': 'button' },
          content: { 'data-part': 'content' },
          icon: { 'data-part': 'icon' },
        },
      },
      {},
      {},
      themes.light
    )
    expect(rulesOf(button().parentElement!)).toContain('opacity:0.5')
    expect(rulesOf(button())).toContain('color:red')
    expect(button().getAttribute('data-part')).toBe('button')
    expect(rulesOf(button().children[0])).toContain('color:blue')
    expect(button().children[0].getAttribute('data-part')).toBe('content')
    expect(rulesOf(iconBox())).toContain('color:green')
    expect(iconBox().getAttribute('data-part')).toBe('icon')
  })

  it('needs an Accordion around it', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mountThemed(() => h(AccordionSummary))).toThrow(
      'An AccordionSummary must be inside an Accordion.'
    )
    vi.restoreAllMocks()
  })
})
