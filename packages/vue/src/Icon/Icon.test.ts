import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Icon, icons, type IconName } from '.'

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })

describe('Icon', () => {
  it('draws the svg of its name, hidden from assistive technology', () => {
    const svg = mountComponent(Icon, { name: 'add' }).find('svg')
    expect(svg.attributes()).toMatchObject({
      viewBox: '0 0 24 24',
      fill: 'currentColor',
      xmlns: 'http://www.w3.org/2000/svg',
      'aria-hidden': 'true',
    })
    expect(svg.find('path').attributes('d')).toBe('M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z')
  })

  it('draws a stroked icon with the attribute names of the DOM, its shapes unfilled', () => {
    const svg = mountComponent(Icon, { name: 'external_link' }).find('svg')
    expect(svg.attributes()).toMatchObject({ stroke: 'currentColor', 'stroke-width': '2' })
    expect(svg.find('path').attributes('fill')).toBe('none')
    expect(svg.find('line').attributes()).toMatchObject({ x1: '10', y1: '14' })
  })

  it('fills with the color of the text, primary by default', () => {
    const rules = rulesOf(mountComponent(Icon, { name: 'hub' }).find('svg').element)
    expect(rules).toContain('fill:currentColor')
    expect(rules).toContain('color:var(--gild-text-primary)')
    expect(
      rulesOf(mountComponent(Icon, { name: 'hub', color: 'secondary' }).find('svg').element)
    ).toContain('color:var(--gild-text-secondary)')
  })

  it("takes the theme's accent text color when it has no color", () => {
    const themes = defineThemes({ light: { ...darkTheme, defaults: { accentTextColor: 'error' } } })
    const rules = rulesOf(
      mountComponent(Icon, { name: 'hub' }, {}, themes.light).find('svg').element
    )
    expect(rules).toContain('color:var(--gild-text-error)')
  })

  it('is square: the size of the theme, a size it names, or a length', () => {
    const size = (props: Record<string, unknown>) =>
      rulesOf(mountComponent(Icon, { name: 'hub', ...props }).find('svg').element)
    expect(size({})).toContain(`width:${darkTheme.icon.lg}`)
    expect(size({})).toContain(`height:${darkTheme.icon.lg}`)
    expect(size({ size: 'sm' })).toContain(`width:${darkTheme.icon.sm}`)
    expect(size({ size: '2rem' })).toContain('height:2rem')
    expect(size({ size: 20 })).toContain('width:20px')
  })

  it('keeps the style props off the svg and passes the other attributes', () => {
    const svg = mountComponent(Icon, {
      name: 'hub',
      m: 2,
      color: 'secondary',
      size: 'sm',
      'data-testid': 'hub-icon',
      'aria-label': 'Hub',
    }).find('svg')
    const attributes = svg.attributes()
    expect(attributes['data-testid']).toBe('hub-icon')
    expect(attributes['aria-label']).toBe('Hub')
    for (const name of ['m', 'color', 'size', 'width', 'height', 'name', 'icon']) {
      expect(attributes).not.toHaveProperty(name)
    }
    expect(rulesOf(svg.element)).toContain('margin:var(--gild-space-2)')
  })

  it('passes its glyph through as, and the filter of its root keeps the style props off the glyph too', () => {
    const svg = mountComponent(Icon, { name: 'add', color: 'secondary', size: 'sm', m: 2 }).find(
      'svg'
    )
    expect(Object.keys(svg.attributes()).sort()).toEqual([
      'aria-hidden',
      'class',
      'fill',
      'viewBox',
      'xmlns',
    ])
    expect(svg.findAll('path')).toHaveLength(1)
  })

  it('takes a class and a style', () => {
    const svg = mountComponent(Icon, { name: 'hub', class: 'mine', style: sheet.own }).find('svg')
    expect(svg.classes()).toContain('mine')
    expect(rulesOf(svg.element)).toContain('opacity:0.5')
  })

  it.each(Object.keys(icons) as IconName[])('draws %s', (name) => {
    const svg = mountComponent(Icon, { name }).find('svg')
    expect(svg.find('path, circle, rect, line, polyline').exists()).toBe(true)
  })

  it('has a component for each icon that draws its svg with the attributes it is given', () => {
    const wrapper = mountThemed(() => h(icons.close, { class: 'glyph', width: 12 }))
    const svg = wrapper.find('svg.glyph')
    expect(svg.attributes()).toMatchObject({ width: '12', viewBox: '0 0 24 24', class: 'glyph' })
    expect(svg.findAll('path')).toHaveLength(1)
  })
})
