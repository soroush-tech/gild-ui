import { h, nextTick } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '../..'
import { mountThemed, rulesOf } from '../../testing/css'
import { Accordion } from '../Accordion'
import { AccordionDetails } from '../AccordionDetails'
import { AccordionSummary } from '../AccordionSummary'
import { AccordionGroup } from './AccordionGroup'
import type { Theme } from '@gild-ui/shared/theme/themes'

const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('button')]
const root = () => document.querySelector<HTMLElement>('[data-testid="group"]')!
const summaries = () => buttons().filter((button) => button.hasAttribute('data-accordion-summary'))
const expanded = () => summaries().map((button) => button.getAttribute('aria-expanded'))

const item = (title: string, props: Record<string, unknown> = {}) =>
  h(Accordion, props, () => [
    h(AccordionSummary, () => title),
    h(AccordionDetails, () => h('button', `In ${title}`)),
  ])

const mount = (
  props: Record<string, unknown> = {},
  items = () => [item('One'), item('Two', { disabled: true }), item('Three')],
  theme?: Theme
) => mountThemed(() => h(AccordionGroup, { 'data-testid': 'group', ...props }, items), theme)

const key = (target: HTMLElement, name: string) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event
}

describe('AccordionGroup', () => {
  describe('the keys', () => {
    it('steps between summaries with the arrows, round the ends, skipping one that is off', () => {
      mount()
      const [one, , three] = summaries()
      key(one, 'ArrowDown')
      expect(document.activeElement).toBe(three)
      key(three, 'ArrowDown')
      expect(document.activeElement).toBe(one)
      key(one, 'ArrowUp')
      expect(document.activeElement).toBe(three)
    })

    it('goes to the first and the last with Home and End, and keeps the page still', () => {
      mount()
      const [one, , three] = summaries()
      expect(key(one, 'End').defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(three)
      key(three, 'Home')
      expect(document.activeElement).toBe(one)
    })

    it('leaves other keys, and keys on other controls, alone', () => {
      mount()
      const [one] = summaries()
      one.focus()
      expect(key(one, 'Enter').defaultPrevented).toBe(false)
      const inner = buttons().find((button) => button.textContent === 'In One')!
      expect(key(inner, 'ArrowDown').defaultPrevented).toBe(false)
      expect(document.activeElement).toBe(one)
    })
  })

  describe('isExclusive', () => {
    it('keeps its accordions as they are, each its own, without it', async () => {
      mount({}, () => [item('One'), item('Two')])
      const [one, two] = summaries()
      one.click()
      two.click()
      await nextTick()
      expect(expanded()).toEqual(['true', 'true'])
    })

    it('closes the others as one is opened, and lets one open at first stay until then', async () => {
      mount({ isExclusive: true }, () => [item('One', { defaultExpanded: true }), item('Two')])
      expect(expanded()).toEqual(['true', 'false'])
      summaries()[1].click()
      await nextTick()
      expect(expanded()).toEqual(['false', 'true'])
      summaries()[1].click()
      await nextTick()
      expect(expanded()).toEqual(['false', 'false'])
    })

    it('leaves an accordion its owner holds to its owner', async () => {
      mount({ isExclusive: true }, () => [item('One', { isExpanded: true }), item('Two')])
      summaries()[1].click()
      await nextTick()
      expect(expanded()).toEqual(['true', 'true'])
    })

    it('takes isExclusive and variant from the theme, an own prop winning', async () => {
      const themes = defineThemes({ light: darkTheme }, {
        AccordionGroup: { defaultProps: { isExclusive: true, variant: 'attached' } },
      } satisfies ThemeComponents)
      mount({}, () => [item('One', { defaultExpanded: true }), item('Two')], themes.light)
      summaries()[1].click()
      await nextTick()
      expect(expanded()).toEqual(['false', 'true'])
      expect(rulesOf(root())).toContain('gap:0')
      document.body.innerHTML = ''
      mount({ variant: 'separated' }, undefined, themes.light)
      expect(rulesOf(root())).toContain('gap:var(--gild-space-1)')
    })
  })

  it('keeps a gap between the accordions by default, and joins them attached', () => {
    mount()
    const rules = rulesOf(root())
    expect(rules).toContain('display:flex')
    expect(rules).toContain('flex-direction:column')
    expect(rules).toContain('gap:var(--gild-space-1)')
    document.body.innerHTML = ''
    mount({ variant: 'attached' })
    expect(rulesOf(root())).toContain('gap:0')
  })

  it('takes space props, a class, a style and the theme styleOverrides on its root', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    const themes = defineThemes({ light: darkTheme }, {
      AccordionGroup: { styleOverrides: { root: { opacity: 0.5 } } },
    } satisfies ThemeComponents)
    mount({ m: 2, class: 'own', style: sheet.own }, undefined, themes.light)
    expect(root().classList).toContain('own')
    const rules = rulesOf(root())
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(rules).toContain('color:red')
    expect(rules).toContain('opacity:0.5')
    expect(root().hasAttribute('variant')).toBe(false)
  })
})
