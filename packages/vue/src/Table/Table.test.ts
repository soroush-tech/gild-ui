import { h } from 'vue'
import { createTheme, darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { getStyleCache } from '../engine'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Table } from './Table'
import { TableBody } from './TableBody'
import { TableCell } from './TableCell'
import { TableContainer } from './TableContainer'
import { TableFooter } from './TableFooter'
import { TableHead } from './TableHead'
import { TableRow } from './TableRow'

/** A table with one row in each section, each with one cell. */
const sample = (tableProps: Record<string, unknown> = {}) =>
  mountThemed(() =>
    h(Table, tableProps, () => [
      h(TableHead, () => h(TableRow, () => h(TableCell, () => 'Name'))),
      h(TableBody, () => h(TableRow, () => h(TableCell, () => 'Ada'))),
      h(TableFooter, () => h(TableRow, () => h(TableCell, () => 'Total'))),
    ])
  )

describe('Table', () => {
  it('is a framed table that fills its width, its own props kept off it', () => {
    const table = sample({ size: 'sm', color: 'secondary' }).find('table')
    const rules = rulesOf(table.element)
    expect(rules).toContain('width:100%')
    expect(rules).toContain('border-collapse:collapse')
    expect(rules).toContain('var(--gild-border-light)')
    expect(table.attributes('size')).toBeUndefined()
    expect(table.attributes('color')).toBeUndefined()
  })

  it('separates its borders under a radius, aligns its text, and takes the style props', () => {
    const table = mountComponent(Table, {
      borderRadius: 'md',
      align: 'center',
      bg: 'paper',
      m: 2,
    }).find('table')
    const rules = rulesOf(table.element)
    expect(rules).toContain('border-collapse:separate')
    expect(rules).toContain('text-align:center')
    expect(rules).toContain('background-color:var(--gild-background-paper)')
    expect(table.attributes('align')).toBeUndefined()
  })

  it('makes the cells of its head header cells, and the others data cells', () => {
    const wrapper = sample()
    expect(wrapper.find('thead th').attributes('scope')).toBe('col')
    expect(wrapper.find('tbody td').text()).toBe('Ada')
    expect(wrapper.find('tfoot td').attributes('scope')).toBeUndefined()
  })

  it('gives its cells its density, padding, ellipsis and sticky header', () => {
    const wrapper = sample({ cellPadding: 'none', hasEllipsis: true, hasStickyHeader: true })
    const head = rulesOf(wrapper.find('th').element)
    expect(head).toContain('padding:0')
    expect(head).toContain('position:sticky')
    expect(head).toContain('white-space:nowrap')
    expect(rulesOf(wrapper.find('td').element)).not.toContain('position:sticky')
  })

  it('renders as another element, with its class and style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const root = mountComponent(Table, { as: 'div', class: 'mine', style: sheet.own }).find('div')
    expect(root.classes()).toContain('mine')
    expect(rulesOf(root.element)).toContain('opacity:0.5')
  })
})

describe('the sections', () => {
  it.each([
    [TableHead, 'thead'],
    [TableBody, 'tbody'],
    [TableFooter, 'tfoot'],
  ] as const)('%o is its element, colored by its tokens', (Section, tag) => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const wrapper = mountThemed(() =>
      h(Table, () =>
        h(Section, { color: 'secondary', bg: 'paper', class: 'mine', style: sheet.own }, () =>
          h(TableRow, () => h(TableCell, () => 'x'))
        )
      )
    )
    const section = wrapper.find(tag)
    const rules = rulesOf(section.element)
    expect(rules).toContain('color:var(--gild-text-secondary)')
    expect(rules).toContain('opacity:0.5')
    expect(section.classes()).toContain('mine')
  })
})

describe('TableCell', () => {
  it('is a data cell outside a table, with a divider and inherited alignment', () => {
    const cell = mountComponent(TableCell, {}, { default: () => '1' }).find('td')
    const rules = rulesOf(cell.element)
    expect(rules).toContain('text-align:inherit')
    expect(rules).toContain('border-bottom-style:solid')
    expect(cell.attributes('aria-sort')).toBeUndefined()
  })

  it('takes its own variant, alignment, size, scope and sort', () => {
    const cell = mountComponent(TableCell, {
      variant: 'head',
      align: 'right',
      size: 'lg',
      scope: 'row',
      sortDirection: 'desc',
      hasEllipsis: false,
      cellPadding: 'normal',
    }).find('th')
    expect(cell.attributes('scope')).toBe('row')
    expect(cell.attributes('aria-sort')).toBe('descending')
    expect(rulesOf(cell.element)).toContain('text-align:right')
    expect(cell.attributes('variant')).toBeUndefined()
    const ascending = mountComponent(TableCell, { sortDirection: 'asc', as: 'th' }).find('th')
    expect(ascending.attributes('aria-sort')).toBe('ascending')
  })

  it('keeps its class and style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const cell = mountComponent(TableCell, { class: 'mine', style: sheet.own, colspan: 2 }).find(
      'td'
    )
    expect(cell.classes()).toContain('mine')
    expect(cell.attributes('colspan')).toBe('2')
    expect(rulesOf(cell.element)).toContain('opacity:0.5')
  })
})

describe('TableRow', () => {
  it('fills when selected and shades on hover, in its own color', () => {
    const row = mountComponent(TableRow, {
      isSelected: true,
      isHoverable: true,
      color: 'secondary',
    }).find('tr')
    expect(rulesOf(row.element)).toContain('background-color:var(--gild-palette-secondary-dark)')
    const { css } = getStyleCache().extract()
    const hovered = Array.from(row.element.classList).some((name) =>
      css.includes(`.${name}:hover{background-color:var(--gild-palette-secondary-light)`)
    )
    expect(hovered).toBe(true)
    expect(row.attributes('isselected')).toBeUndefined()
  })

  it("takes its table's color, and its theme's default without one", () => {
    const wrapper = mountThemed(() =>
      h(Table, { color: 'secondary' }, () =>
        h(TableBody, () => h(TableRow, { isSelected: true }, () => h(TableCell, () => 'x')))
      )
    )
    expect(rulesOf(wrapper.find('tr').element)).toContain(
      'background-color:var(--gild-palette-secondary-dark)'
    )
    const themed = createTheme(darkTheme, { defaults: { color: 'secondary' } })
    const row = mountComponent(TableRow, { isSelected: true }, {}, themed).find('tr')
    expect(rulesOf(row.element)).toContain('palette-secondary-dark')
  })
})

describe('TableContainer', () => {
  it('is a View that scrolls across', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const box = mountComponent(
      TableContainer,
      { class: 'mine', style: sheet.own, maxHeight: '10rem' },
      { default: () => 'table' }
    ).find('div')
    const rules = rulesOf(box.element)
    expect(rules).toContain('overflow-x:auto')
    expect(rules).toContain('max-height:10rem')
    expect(rules).toContain('opacity:0.5')
    expect(box.classes()).toContain('mine')
    expect(box.text()).toBe('table')
    expect(mountComponent(TableContainer, { as: 'section' }).find('section').exists()).toBe(true)
  })
})
