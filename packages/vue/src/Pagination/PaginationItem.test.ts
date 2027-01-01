import { getStyleCache } from '../engine'
import { StyleSheet } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { PaginationItem } from './PaginationItem'

describe('PaginationItem', () => {
  it('is a button with its page, its own props kept off it', () => {
    const button = mountComponent(PaginationItem, {}, { page: () => '3' }).find('button')
    expect(button.text()).toBe('3')
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('aria-current')).toBeUndefined()
    expect(button.attributes('variant')).toBeUndefined()
    const rules = rulesOf(button.element)
    expect(rules).toContain('min-width:2rem')
    expect(rules).toContain('border-radius:9999px')
  })

  it('marks the selected page, in its color', () => {
    const button = mountComponent(
      PaginationItem,
      { isSelected: true, color: 'secondary' },
      { page: () => '2' }
    ).find('button')
    expect(button.attributes('aria-current')).toBe('page')
    expect(rulesOf(button.element)).toContain('background-color:var(--gild-palette-secondary-main)')
  })

  it.each(['first', 'previous', 'next', 'last'] as const)(
    'draws the %s control as its glyph',
    (type) => {
      const button = mountComponent(PaginationItem, { type }).find('button')
      expect(button.find('svg').exists()).toBe(true)
    }
  )

  it('turns the glyphs right to left', () => {
    const button = mountComponent(PaginationItem, { type: 'next' }).find('button')
    const { css } = getStyleCache().extract()
    const turned = Array.from(button.element.classList).some((name) =>
      css.includes(`.${name} svg:where(:dir(rtl)){transform:scaleX(-1);}`)
    )
    expect(turned).toBe(true)
  })

  it('draws an ellipsis as a span that no one presses', async () => {
    const onClick = vi.fn()
    const wrapper = mountComponent(PaginationItem, {
      type: 'end-ellipsis',
      disabled: true,
      size: 'sm',
      onClick,
    })
    const ellipsis = wrapper.find('span')
    expect(ellipsis.text()).toBe('...')
    expect(wrapper.find('button').exists()).toBe(false)
    expect(ellipsis.attributes('disabled')).toBeUndefined()
    expect(rulesOf(ellipsis.element)).toContain('min-width:1.75rem')
    await ellipsis.trigger('click')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders as another element, with no button type', () => {
    const link = mountComponent(PaginationItem, { as: 'a', href: '/2' }, { page: () => '2' }).find(
      'a'
    )
    expect(link.attributes('href')).toBe('/2')
    expect(link.attributes('type')).toBeUndefined()
  })

  it('is disabled, and takes a click', async () => {
    const onClick = vi.fn()
    const wrapper = mountComponent(PaginationItem, { onClick }, { page: () => '1' })
    await wrapper.find('button').trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
    const disabled = mountComponent(PaginationItem, { disabled: true }).find('button')
    expect(disabled.attributes('disabled')).toBe('')
  })

  it('overrides its slot, then its style and class', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const button = mountComponent(PaginationItem, {
      class: 'mine',
      style: sheet.own,
      slotProps: { root: { 'data-root': 'r' } },
    }).find('button')
    expect(button.classes()).toContain('mine')
    expect(button.attributes('data-root')).toBe('r')
    expect(rulesOf(button.element)).toContain('opacity:0.5')
    const ellipsis = mountComponent(PaginationItem, {
      type: 'start-ellipsis',
      style: sheet.own,
      slotProps: { ellipsis: { 'data-ellipsis': 'e' } },
    }).find('span')
    expect(ellipsis.attributes('data-ellipsis')).toBe('e')
    expect(rulesOf(ellipsis.element)).toContain('opacity:0.5')
  })
})
