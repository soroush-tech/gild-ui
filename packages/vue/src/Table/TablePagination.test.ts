import { h, nextTick, ref } from 'vue'
import { StyleSheet } from '..'
import { mountComponent, mountThemed, rulesOf } from '../testing/css'
import { Table } from './Table'
import { TableFooter } from './TableFooter'
import { TableRow } from './TableRow'
import { TablePagination } from './TablePagination'
import { TablePaginationActions } from './TablePaginationActions'

const labels = (wrapper: ReturnType<typeof mountComponent>) =>
  wrapper.findAll('button').map((button) => button.attributes('aria-label'))

const paging = { count: 57, page: 0, rowsPerPage: 10 }

describe('TablePagination', () => {
  it('is a footer cell across the row, with the selector, the range and the buttons', () => {
    const wrapper = mountThemed(() =>
      h(Table, () => h(TableFooter, () => h(TableRow, () => h(TablePagination, paging))))
    )
    const cell = wrapper.find('tfoot td')
    expect(cell.attributes('colspan')).toBe('1000')
    expect(cell.text()).toContain('Rows per page:')
    expect(cell.text()).toContain('1-10 of 57')
    const select = cell.find('select')
    expect(select.attributes('aria-label')).toBe('Rows per page')
    expect(select.findAll('option').map((option) => option.text())).toEqual([
      '10',
      '25',
      '50',
      '100',
    ])
    expect(labels(wrapper)).toEqual(['Go to previous page', 'Go to next page'])
    expect(cell.attributes('count')).toBeUndefined()
  })

  it('emits the page and the size it is asked for', async () => {
    const onPageChange = vi.fn()
    const onRowsPerPageChange = vi.fn()
    const wrapper = mountComponent(TablePagination, {
      ...paging,
      onPageChange,
      onRowsPerPageChange,
      shouldShowFirstButton: true,
      shouldShowLastButton: true,
    })
    expect(labels(wrapper)).toEqual([
      'Go to first page',
      'Go to previous page',
      'Go to next page',
      'Go to last page',
    ])
    await wrapper.find('[aria-label="Go to last page"]').trigger('click')
    expect(onPageChange).toHaveBeenLastCalledWith(5)
    await wrapper.find('select').setValue('25')
    expect(onRowsPerPageChange).toHaveBeenCalledWith(25)
    const pagination = wrapper.findComponent(TablePagination)
    expect(pagination.emitted('update:page')).toEqual([[5]])
    expect(pagination.emitted('update:rowsPerPage')).toEqual([[25]])
  })

  it('follows v-model:page and v-model:rowsPerPage', async () => {
    const page = ref(0)
    const rowsPerPage = ref(10)
    const wrapper = mountThemed(() =>
      h(TablePagination, {
        count: 57,
        page: page.value,
        rowsPerPage: rowsPerPage.value,
        'onUpdate:page': (value: number) => (page.value = value),
        'onUpdate:rowsPerPage': (value: number) => (rowsPerPage.value = value),
      })
    )
    await wrapper.find('[aria-label="Go to next page"]').trigger('click')
    await nextTick()
    expect(wrapper.text()).toContain('11-20 of 57')
    await wrapper.find('select').setValue('50')
    await nextTick()
    expect(rowsPerPage.value).toBe(50)
  })

  it('hides the selector with fewer than two options, and takes its labels', () => {
    const wrapper = mountComponent(
      TablePagination,
      {
        count: -1,
        page: 1,
        rowsPerPage: 10,
        rowsPerPageOptions: [10],
        displayedRowsLabel: ({ from, to }: { from: number; to: number }) => `${from} to ${to}`,
        getItemAriaLabel: (type: string) => type,
      },
      { rowsPerPageLabel: () => 'Per page' }
    )
    expect(wrapper.find('select').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Per page')
    expect(wrapper.text()).toContain('11 to 20')
    expect(labels(wrapper)).toEqual(['previous', 'next'])
    const labelled = mountComponent(
      TablePagination,
      { ...paging, rowsPerPageOptions: [5, { label: 'All', value: -1 }] },
      { rowsPerPageLabel: () => 'Per page' }
    )
    expect(labelled.text()).toContain('Per page')
    expect(labelled.findAll('option').map((option) => option.text())).toEqual(['5', 'All'])
  })

  it('disables every control, and keeps its cell props, span, class and style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const wrapper = mountComponent(TablePagination, {
      ...paging,
      page: 2,
      disabled: true,
      colspan: 3,
      size: 'sm',
      class: 'mine',
      style: sheet.own,
    })
    const cell = wrapper.find('td')
    expect(cell.attributes('colspan')).toBe('3')
    expect(cell.classes()).toContain('mine')
    expect(rulesOf(cell.element)).toContain('opacity:0.5')
    expect(wrapper.find('select').attributes('disabled')).toBe('')
    expect(wrapper.findAll('button').every((button) => button.attributes('disabled') === '')).toBe(
      true
    )
    const spanned = mountComponent(TablePagination, { ...paging, colSpan: 4 }).find('td')
    expect(spanned.attributes('colspan')).toBe('4')
  })

  it('renders as another element', () => {
    const wrapper = mountComponent(TablePagination, { ...paging, as: 'div' })
    expect(wrapper.find('td').exists()).toBe(false)
    expect(wrapper.text()).toContain('1-10 of 57')
  })
})

describe('TablePaginationActions', () => {
  it('turns its buttons off at the ends, small by default', () => {
    const wrapper = mountComponent(TablePaginationActions, {
      ...paging,
      page: 5,
      getItemAriaLabel: (type: string) => type,
      shouldShowFirstButton: true,
      shouldShowLastButton: true,
    })
    const disabled = wrapper
      .findAll('button')
      .map((button) => [button.attributes('aria-label'), button.attributes('disabled') === ''])
    expect(disabled).toEqual([
      ['first', false],
      ['previous', false],
      ['next', true],
      ['last', true],
    ])
    expect(rulesOf(wrapper.find('button').element)).toContain('min-width:1.75rem')
    expect(rulesOf(wrapper.find('div').element)).toContain('display:inline-flex')
  })

  it('emits the target page, in its own size', async () => {
    const onPageChange = vi.fn()
    const wrapper = mountComponent(TablePaginationActions, {
      ...paging,
      page: 2,
      size: 'lg',
      getItemAriaLabel: (type: string) => type,
      onPageChange,
      shouldShowFirstButton: true,
    })
    for (const name of ['first', 'previous', 'next']) {
      await wrapper.find(`[aria-label="${name}"]`).trigger('click')
    }
    expect(onPageChange.mock.calls).toEqual([[0], [1], [3]])
    expect(rulesOf(wrapper.find('button').element)).toContain('min-width:2.5rem')
  })
})
