import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { Badge } from './Badge'

const mail = { default: () => h('button', { 'aria-describedby': 'own' }, 'Mail') }
const markOf = (wrapper: ReturnType<typeof mountComponent>) => wrapper.find('[aria-hidden="true"]')

describe('Badge', () => {
  it('draws its count over what it sits over, hidden from assistive technology', () => {
    const wrapper = mountComponent(Badge, { badgeContent: 4 }, mail)
    const root = wrapper.find('span')
    expect(rulesOf(root.element)).toContain('position:relative')
    expect(root.find('button').text()).toBe('Mail')
    const mark = markOf(wrapper)
    expect(mark.text()).toBe('4')
    const rules = rulesOf(mark.element)
    expect(rules).toContain('background-color:var(--gild-palette-error-main)')
    expect(rules).toContain('inset-inline-end:0')
    expect(rules).toContain('translate(50%, -50%)')
  })

  it('shows a count past max as max+, and nothing for zero unless asked', () => {
    expect(markOf(mountComponent(Badge, { badgeContent: 120 })).text()).toBe('99+')
    expect(markOf(mountComponent(Badge, { badgeContent: 12, max: 9 })).text()).toBe('9+')
    expect(markOf(mountComponent(Badge, { badgeContent: 0 })).exists()).toBe(false)
    expect(markOf(mountComponent(Badge, { badgeContent: 0, shouldShowZero: true })).text()).toBe(
      '0'
    )
    expect(markOf(mountComponent(Badge, { badgeContent: 3, isHidden: true })).exists()).toBe(false)
  })

  it('draws a dot without its content, in its color, on the corner it is given', () => {
    const mark = markOf(
      mountComponent(Badge, {
        variant: 'dot',
        badgeContent: 5,
        color: 'primary',
        overlap: 'circular',
        anchorOrigin: { vertical: 'bottom', horizontal: 'start' },
      })
    )
    expect(mark.text()).toBe('')
    const rules = rulesOf(mark.element)
    expect(rules).toContain('width:8px')
    expect(rules).toContain('background-color:var(--gild-palette-primary-main)')
    expect(rules).toContain('bottom:14%')
    expect(rules).toContain('inset-inline-start:14%')
    expect(rules).toContain('translate(-50%, 50%)')
  })

  it('takes its defaults from the theme', () => {
    const themes = defineThemes({ light: darkTheme }, {
      Badge: { defaultProps: { max: 9, color: 'secondary' } },
    } satisfies ThemeComponents)
    const mark = markOf(mountComponent(Badge, { badgeContent: 20 }, {}, themes.light))
    expect(mark.text()).toBe('9+')
    expect(rulesOf(mark.element)).toContain('background-color:var(--gild-palette-secondary-main)')
  })

  it('has its one element described by its label, which a screen reader hears', () => {
    const wrapper = mountComponent(Badge, { badgeContent: 4, badgeLabel: '4 new' }, mail)
    const label = wrapper.findAll('span').find((span) => span.text() === '4 new')
    const id = label?.attributes('id')
    expect(id).toBeTruthy()
    expect(rulesOf(label!.element)).toContain('clip:rect(0 0 0 0)')
    expect(wrapper.find('button').attributes('aria-describedby')).toBe(`own ${id}`)
  })

  it('reads its label with content that is not one element', () => {
    const wrapper = mountComponent(
      Badge,
      { badgeContent: 4, badgeLabel: '4 new' },
      { default: () => 'Inbox' }
    )
    expect(wrapper.text()).toContain('Inbox')
    expect(wrapper.text()).toContain('4 new')
    const plain = mountComponent(
      Badge,
      { badgeContent: 4, badgeLabel: '4 new' },
      { default: () => h('button', 'Mail') }
    )
    expect(plain.find('button').attributes('aria-describedby')).toMatch(/\S/)
  })

  it('has no label without a badge', () => {
    const wrapper = mountComponent(Badge, { badgeLabel: '0 new' }, mail)
    expect(wrapper.text()).toBe('Mail')
    expect(wrapper.find('button').attributes('aria-describedby')).toBe('own')
  })

  it('puts its class, style, space props, data-testid and slotProps on its elements', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' }, mark: { opacity: 0.5 } })
    const wrapper = mountComponent(Badge, {
      badgeContent: 1,
      badgeLabel: 'one',
      class: 'a',
      style: sheet.own,
      m: 2,
      'data-testid': 'badge',
      slotProps: {
        badge: { className: 'mark', style: sheet.mark },
        label: { 'data-slot': 'label' },
      },
    })
    const root = wrapper.find('[data-testid="badge"]')
    expect(root.classes()).toContain('a')
    expect(rulesOf(root.element)).toContain('color:red')
    expect(rulesOf(root.element)).toContain('margin:var(--gild-space-2)')
    const mark = markOf(wrapper)
    expect(mark.classes()).toContain('mark')
    expect(rulesOf(mark.element)).toContain('opacity:0.5')
    expect(wrapper.find('[data-slot="label"]').text()).toBe('one')
    expect(Object.keys(root.attributes()).sort()).toEqual(['class', 'data-testid'])
  })

  it('applies theme.components.Badge to its slots', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Badge: { styleOverrides: { root: { color: 'red' }, badge: { opacity: 0.5 } } } }
    )
    const wrapper = mountComponent(Badge, { badgeContent: 1 }, {}, themes.light)
    expect(rulesOf(wrapper.find('span').element)).toContain('color:red')
    expect(rulesOf(markOf(wrapper).element)).toContain('opacity:0.5')
  })
})
