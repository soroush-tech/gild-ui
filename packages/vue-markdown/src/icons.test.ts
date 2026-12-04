import { createTheme } from '@gild-ui/core/theme'
import { mountComponent, rulesOf, theme } from './testing/css'
import { CheckIcon, CopyIcon } from './icons'

describe('the icons of the copy control', () => {
  it('are square svgs of a length, filled with the colour of their text', () => {
    const svg = mountComponent(CopyIcon, { color: 'primary', size: '1.1rem' }).find('svg')
    expect(svg.attributes('viewBox')).toBe('0 -960 960 960')
    expect(svg.attributes('aria-hidden')).toBe('true')
    expect(svg.find('path').exists()).toBe(true)
    const rules = rulesOf(svg.element)
    expect(rules).toContain('width:1.1rem')
    expect(rules).toContain('height:1.1rem')
    expect(rules).toContain('color:var(--soroush-text-primary)')
    expect(rules).toContain('fill:currentColor')
  })

  it('take a size of the theme by its name', () => {
    const themed = createTheme(theme, { icon: { md: '3px' } })
    const svg = mountComponent(CheckIcon, { color: 'success', size: 'md' }, {}, themed).find('svg')
    expect(rulesOf(svg.element)).toContain('width:3px')
    expect(rulesOf(svg.element)).toContain('color:var(--soroush-text-success)')
  })
})
