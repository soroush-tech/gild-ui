import { h, nextTick, ref } from 'vue'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Pagination } from './Pagination'
import { usePagination } from './usePagination'

const labels = (wrapper: ReturnType<typeof mountComponent>) =>
  wrapper.findAll('button').map((button) => button.attributes('aria-label'))

describe('Pagination', () => {
  it('is a nav landmark with its default name, or the one it is given', () => {
    const nav = mountComponent(Pagination, { count: 5 }).find('nav')
    expect(nav.attributes('aria-label')).toBe('pagination navigation')
    expect(rulesOf(nav.find('ul').element)).toContain('list-style:none')
    const named = mountComponent(Pagination, { count: 5, 'aria-label': 'results' }).find('nav')
    expect(named.attributes('aria-label')).toBe('results')
  })

  it('names its pages and controls, and marks the current page', () => {
    const wrapper = mountComponent(Pagination, {
      count: 5,
      defaultPage: 2,
      shouldShowFirstButton: true,
      shouldShowLastButton: true,
    })
    expect(labels(wrapper)).toEqual([
      'Go to first page',
      'Go to previous page',
      'Go to page 1',
      'page 2',
      'Go to page 3',
      'Go to page 4',
      'Go to page 5',
      'Go to next page',
      'Go to last page',
    ])
    const current = wrapper.find('[aria-current="page"]')
    expect(current.text()).toBe('2')
    // Its own props are not attributes of the nav.
    expect(wrapper.find('nav').attributes('count')).toBeUndefined()
  })

  it('leaves out previous and next by the flags', () => {
    const wrapper = mountComponent(Pagination, {
      count: 3,
      shouldHidePrevButton: true,
      shouldHideNextButton: true,
    })
    expect(labels(wrapper)).toEqual(['page 1', 'Go to page 2', 'Go to page 3'])
  })

  it('hides the ellipses from the screen reader', () => {
    const wrapper = mountComponent(Pagination, { count: 11, defaultPage: 6 })
    const hidden = wrapper.findAll('li[aria-hidden="true"]')
    expect(hidden).toHaveLength(2)
    expect(hidden[0].text()).toBe('...')
    expect(hidden[0].find('span').attributes('aria-label')).toBeUndefined()
  })

  it('pages on its own, emitting change and update:modelValue with the page', async () => {
    const wrapper = mountComponent(Pagination, { count: 5 })
    await wrapper.find('[aria-label="Go to page 3"]').trigger('click')
    const pagination = wrapper.findComponent(Pagination)
    expect(pagination.emitted('change')).toEqual([[3]])
    expect(pagination.emitted('update:modelValue')).toEqual([[3]])
    expect(wrapper.find('[aria-current="page"]').text()).toBe('3')
  })

  it('follows v-model, and page, when they are given', async () => {
    const page = ref(1)
    const wrapper = mountThemed(() =>
      h(Pagination, {
        count: 5,
        modelValue: page.value,
        'onUpdate:modelValue': (value: number) => (page.value = value),
      })
    )
    await wrapper.find('[aria-label="Go to next page"]').trigger('click')
    await nextTick()
    expect(page.value).toBe(2)
    expect(wrapper.find('[aria-current="page"]').text()).toBe('2')

    const controlled = mountComponent(Pagination, { count: 5, page: 1 })
    await controlled.find('[aria-label="Go to next page"]').trigger('click')
    expect(controlled.find('[aria-current="page"]').text()).toBe('1')
  })

  it('disables every item, and takes the names it is given', () => {
    const disabled = mountComponent(Pagination, { count: 3, disabled: true })
    expect(disabled.findAll('button').every((button) => button.attributes('disabled') === '')).toBe(
      true
    )
    const named = mountComponent(Pagination, {
      count: 3,
      getItemAriaLabel: (type: string, page: number | null) =>
        type === 'page' ? `Seite ${page}` : `Zur ${type}`,
    })
    expect(labels(named)).toContain('Seite 2')
    expect(labels(named)).toContain('Zur next')
  })

  it('gives its items their color, shape and size', () => {
    const wrapper = mountComponent(Pagination, {
      count: 3,
      color: 'secondary',
      variant: 'outlined',
      shape: 'rounded',
      size: 'lg',
    })
    const rules = rulesOf(wrapper.find('[aria-current="page"]').element)
    expect(rules).toContain('min-width:2.5rem')
    expect(rules).toContain('background-color:var(--gild-palette-secondary-main)')
    expect(rules).toContain('border-radius:var(--gild-radii-md)')
  })

  it('overrides its slots, then its style and class', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, list: { gap: 8 } })
    const wrapper = mountComponent(Pagination, {
      count: 3,
      class: 'mine',
      style: sheet.own,
      m: 2,
      slotProps: { root: { 'data-root': 'r' }, list: { style: sheet.list, 'data-list': 'l' } },
    })
    const nav = wrapper.find('nav')
    expect(nav.classes()).toContain('mine')
    expect(nav.attributes('data-root')).toBe('r')
    expect(rulesOf(nav.element)).toContain('opacity:0.5')
    expect(rulesOf(nav.element)).toContain('margin:var(--gild-space-2)')
    const list = wrapper.find('ul')
    expect(list.attributes('data-list')).toBe('l')
    expect(rulesOf(list.element)).toContain('gap:8px')
  })
})

describe('usePagination', () => {
  it('pages on its own, and calls onChange', () => {
    const onChange = vi.fn()
    const { items } = usePagination({ count: 3, onChange })
    expect(items.value.find((item) => item.isSelected)?.page).toBe(1)
    items.value.at(-1)?.onClick?.()
    expect(onChange).toHaveBeenCalledWith(2)
    expect(items.value.find((item) => item.isSelected)?.page).toBe(2)
    // An ellipsis has no onClick.
    const { items: long } = usePagination({ count: 11, defaultPage: 6 })
    expect(long.value.find((item) => item.type === 'end-ellipsis')).not.toHaveProperty('onClick')
  })

  it('follows a page it is given, and its changes', () => {
    const page = ref(2)
    const { items } = usePagination(() => ({ count: 3, page: page.value }))
    items.value[0].onClick?.()
    expect(items.value.find((item) => item.isSelected)?.page).toBe(2)
    page.value = 3
    expect(items.value.find((item) => item.isSelected)?.page).toBe(3)
  })
})
