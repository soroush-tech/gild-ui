import { h } from 'vue'
import { StyleSheet } from '..'
import { getStyleCache } from '../engine'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Table } from './Table'
import { TableSortLabel } from './TableSortLabel'

/** Whether a rule of the element's classes under `selector` holds `declaration`. */
const hasRule = (element: Element, selector: string, declaration: string) => {
  const { css } = getStyleCache().extract()
  return Array.from(element.classList).some((name) =>
    new RegExp(String.raw`\.${name}${selector}[^{]*\{[^}]*${declaration}`).test(css)
  )
}

describe('TableSortLabel', () => {
  it('is a button with its label and a hidden arrow, its state kept off it', () => {
    const button = mountComponent(TableSortLabel, {}, { default: () => 'Name' }).find('button')
    expect(button.text()).toBe('Name')
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('isactive')).toBeUndefined()
    const icon = button.find('svg')
    expect(icon.classes()).toContain('sort-icon')
    expect(rulesOf(icon.element)).toContain('opacity:0')
    expect(rulesOf(icon.element)).toContain('transform:none')
    expect(rulesOf(button.element)).toContain('display:inline-flex')
    expect(hasRule(button.element, ':hover .sort-icon', 'opacity:0.5')).toBe(true)
  })

  it('shows the arrow of the active column, turned for a descending sort', () => {
    const button = mountComponent(TableSortLabel, { isActive: true, direction: 'desc' }).find(
      'button'
    )
    const icon = button.find('svg')
    expect(rulesOf(icon.element)).toContain('opacity:1')
    expect(rulesOf(icon.element)).toContain('transform:rotate(180deg)')
    expect(hasRule(button.element, ':hover .sort-icon', 'opacity')).toBe(false)
  })

  it('dims the inactive arrow when its table keeps it, and its own prop wins', () => {
    const wrapper = mountThemed(() =>
      h(Table, { shouldHideSortIcon: false }, () => [
        h(TableSortLabel, { 'data-testid': 'table' }),
        h(TableSortLabel, { 'data-testid': 'own', shouldHideSortIcon: true }),
      ])
    )
    expect(rulesOf(wrapper.find('[data-testid="table"] svg').element)).toContain('opacity:0.5')
    expect(rulesOf(wrapper.find('[data-testid="own"] svg').element)).toContain('opacity:0')
  })

  it('takes a click, another icon, its props, and the overrides of its slots', async () => {
    const onClick = vi.fn()
    const sheet = StyleSheet.create({ root: { opacity: 0.25 }, icon: { opacity: 0.75 } })
    const wrapper = mountComponent(TableSortLabel, {
      onClick,
      type: 'submit',
      class: 'mine',
      style: sheet.root,
      iconName: 'expand_more',
      iconProps: { 'data-icon': 'i', style: sheet.icon },
      slotProps: { root: { 'data-root': 'r' }, icon: { className: 'slot-icon' } },
    })
    const button = wrapper.find('button')
    await button.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
    expect(button.attributes('type')).toBe('submit')
    expect(button.attributes('data-root')).toBe('r')
    expect(button.classes()).toContain('mine')
    expect(rulesOf(button.element)).toContain('opacity:0.25')
    const icon = button.find('svg')
    expect(icon.attributes('data-icon')).toBe('i')
    expect(icon.classes()).toEqual(expect.arrayContaining(['sort-icon', 'slot-icon']))
    expect(rulesOf(icon.element)).toContain('opacity:0.75')
  })
})
