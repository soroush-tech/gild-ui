import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { Quote } from './Quote'

describe('Quote', () => {
  it('is a div with the primary border on the side its text starts', () => {
    const div = mountComponent(Quote, {}, { default: () => 'Said' }).find('div')
    expect(div.text()).toBe('Said')
    expect(rulesOf(div.element)).toContain(
      'border-inline-start:2px solid var(--gild-border-primary)'
    )
  })

  it('takes the style props of a View, and puts its class, style and attributes on its element', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    const div = mountComponent(Quote, {
      pl: 2,
      class: 'a',
      style: sheet.own,
      'data-x': '1',
    }).find('div')
    const rules = rulesOf(div.element)
    expect(rules).toContain('padding-left:var(--gild-space-2)')
    expect(rules).toContain('color:red')
    expect(div.classes()).toContain('a')
    expect(Object.keys(div.attributes()).sort()).toEqual(['class', 'data-x'])
  })

  it('applies theme.components.Quote, over the View it is', () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
        View: { styleOverrides: { root: { opacity: 0.5 } } },
        Quote: { styleOverrides: { root: { color: 'red' } } },
      }
    )
    const rules = rulesOf(mountComponent(Quote, {}, {}, themes.light).find('div').element)
    expect(rules).toContain('color:red')
    expect(rules).toContain('opacity:0.5')
  })
})
