import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { getStyleCache } from '../engine'
import { mountComponent, rulesOf } from '../testing/css'
import { View } from '../View'
import { Grid } from './Grid'

describe('Grid', () => {
  it('is a grid of its items, with the columns, gaps and spans it is given', () => {
    const wrapper = mountComponent(
      Grid,
      { gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 },
      { default: () => [h(View, { span: 2 }, () => 'a'), h(View, () => 'b')] }
    )
    const grid = wrapper.find('div')
    expect(grid.text()).toBe('ab')
    const rules = rulesOf(grid.element)
    expect(rules).toContain('display:grid')
    expect(rules).toContain('grid-template-columns:repeat(3, 1fr)')
    expect(rules).toContain('gap:var(--gild-space-2)')
    expect(rulesOf(grid.find('div').element)).toContain('grid-column:span 2')
  })

  it('lays out the columns of the theme by breakpoint for `layout`', () => {
    const grid = mountComponent(Grid, { layout: true }).find('div')
    expect(grid.attributes('layout')).toBeUndefined()
    const { css } = getStyleCache().extract()
    const own = Array.from(grid.element.classList).filter((name) => css.includes(`.${name}`))
    expect(
      own.some((name) => /@media[^{]*\{[^@]*repeat\(8/.test(css.slice(css.indexOf(name) - 200)))
    ).toBeDefined()
    expect(css).toContain('repeat(4, minmax(0, 1fr))')
  })

  it('takes the props of a View, and theme.components.Grid', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Grid: { styleOverrides: { root: { color: 'red' } } } }
    )
    const grid = mountComponent(
      Grid,
      { bg: 'paper', class: 'mine', alignItems: 'center' },
      {},
      themes.light
    ).find('div')
    expect(grid.classes()).toContain('mine')
    const rules = rulesOf(grid.element)
    expect(rules).toContain('background-color:var(--gild-background-paper)')
    expect(rules).toContain('align-items:center')
    expect(rules).toContain('color:red')
  })
})
