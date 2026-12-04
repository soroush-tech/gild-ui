import { h } from 'vue'
import { baseTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { Typography } from './Typography'

describe('Typography', () => {
  it('renders the tag of the variant the theme names', () => {
    expect(
      mountComponent(Typography, {}, { default: () => 'text' })
        .find('p')
        .text()
    ).toBe('text')
    expect(mountComponent(Typography, { variant: 'h1' }).find('h1').exists()).toBe(true)
    expect(mountComponent(Typography, { variant: 'h3' }).find('h3').exists()).toBe(true)
  })

  it('takes its type from the theme variant', () => {
    const { element } = mountComponent(Typography, { variant: 'h1' }).find('h1')
    const { fontSize } = baseTheme.typography.h1
    expect(rulesOf(element)).toContain(`font-size:var(--soroush-font-sizes-${fontSize})`)
    expect(rulesOf(element)).toContain('font-weight:var(--soroush-font-weights-')
  })

  it('takes the text transform and the letter spacing of a variant, and nothing a variant lacks', () => {
    const overline = rulesOf(
      mountComponent(Typography, { variant: 'overline' }).find('span').element
    )
    expect(overline).toContain('text-transform:uppercase')
    expect(overline).toContain('letter-spacing:var(--soroush-letter-spacings-wider)')
    const inherit = rulesOf(mountComponent(Typography, { variant: 'inherit' }).find('span').element)
    expect(inherit).not.toContain('font-size')
    expect(inherit).not.toContain('font-weight')
    expect(inherit).not.toContain('letter-spacing')
    expect(inherit).not.toContain('text-transform')
  })

  it('renders as another tag', () => {
    const wrapper = mountComponent(Typography, { as: 'span' })
    expect(wrapper.find('span').exists()).toBe(true)
    expect(wrapper.find('p').exists()).toBe(false)
  })

  it('renders as a component', () => {
    const Custom = (_: unknown, { slots }: { slots: { default?: () => unknown } }) =>
      h('section', { class: 'custom' }, slots.default?.() as string)
    const wrapper = mountComponent(Typography, { as: Custom }, { default: () => 'text' })
    expect(wrapper.find('section.custom').text()).toBe('text')
  })

  it('takes the color, the alignment and the text options', () => {
    const { element } = mountComponent(Typography, {
      color: 'primary',
      align: 'center',
      gutterBottom: true,
      noWrap: true,
      textTransform: 'uppercase',
    }).find('p')
    const rules = rulesOf(element)
    expect(rules).toContain('color:var(--soroush-text-primary)')
    expect(rules).toContain('text-align:center')
    expect(rules).toContain('margin-bottom:0.5em')
    expect(rules).toContain('white-space:nowrap')
    expect(rules).toContain('text-transform:uppercase')
  })

  it('adds nothing for the options that are off', () => {
    const rules = rulesOf(mountComponent(Typography).find('p').element)
    expect(rules).not.toContain('text-align')
    expect(rules).not.toContain('margin-bottom:0.5em')
    expect(rules).not.toContain('white-space')
  })

  it('keeps its own props off the element and passes the rest', () => {
    const wrapper = mountComponent(Typography, {
      variant: 'h2',
      align: 'left',
      noWrap: true,
      gutterBottom: true,
      dateTime: '2026-01-01',
      id: 'x',
    })
    const element = wrapper.find('h2')
    expect(Object.keys(element.attributes()).sort()).toEqual(['class', 'datetime', 'id'])
  })

  it('merges class, style and slotProps.root', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    const { element } = mountComponent(Typography, {
      class: 'a',
      style: sheet.own,
      slotProps: { root: { className: 'b', 'data-slot': 'on' } },
    }).find('p')
    expect(element.classList).toContain('a')
    expect(element.classList).toContain('b')
    expect(element.getAttribute('data-slot')).toBe('on')
    expect(rulesOf(element)).toContain('color:red')
  })

  it('applies theme.components.Typography', () => {
    const themes = defineThemes(
      { light: baseTheme },
      { Typography: { styleOverrides: { root: { color: 'red' } } } }
    )
    expect(rulesOf(mountComponent(Typography, {}, {}, themes.light).find('p').element)).toContain(
      'color:red'
    )
  })
})
