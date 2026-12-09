import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { mountThemed } from '../testing/css'
import { Table } from './Table'
import { TableBody } from './TableBody'
import { TableCell } from './TableCell'
import { TableControl } from './TableControl'
import { TableRow } from './TableRow'
import { useTablePagination } from './useTablePagination'
import { useTableSelection } from './useTableSelection'
import { useTableSort } from './useTableSort'

type Row = { name: string; n: number }

const rows: Row[] = [
  { name: 'b', n: 2 },
  { name: 'a', n: 3 },
  { name: 'c', n: 1 },
]

/** Runs a composable in a component's `setup` and gives back what it returned. */
function withSetup<T>(composable: () => T): T {
  let result: T | undefined
  mount(
    defineComponent({
      setup() {
        result = composable()
        return () => null
      },
    })
  )
  return result as T
}

describe('TableControl', () => {
  it('draws each visible row with its slot, with no element of its own', () => {
    const wrapper = mountThemed(() =>
      h(Table, () =>
        h(TableBody, () =>
          h(
            TableControl,
            { data: rows, pagination: { page: 0, rowsPerPage: 2 } },
            {
              default: ({ row, index }: { row: (typeof rows)[number]; index: number }) =>
                h(TableRow, { key: row.name }, () => h(TableCell, () => `${index}:${row.name}`)),
            }
          )
        )
      )
    )
    expect(wrapper.findAll('tbody > tr').map((row) => row.text())).toEqual(['0:b', '1:a'])
  })

  it('sorts by the active column, with a function of its own, and draws nothing without a slot', () => {
    const sort = withSetup(() => useTableSort(['name', 'n'] as const))
    sort.value.n.onClick()
    // The component is not generic: a sort function reads the rows it is given.
    const sortFunction = vi.fn((a: unknown, b: unknown) => (a as Row).n - (b as Row).n)
    const wrapper = mountThemed(() =>
      h(
        TableControl,
        { data: rows, sort: sort.value, sortFunction },
        { default: ({ row }: { row: (typeof rows)[number] }) => h('i', row.name) }
      )
    )
    expect(wrapper.findAll('i').map((cell) => cell.text())).toEqual(['a', 'b', 'c'])
    expect(sortFunction).toHaveBeenCalledWith(expect.anything(), expect.anything(), 'n')
    expect(mountThemed(() => h(TableControl, { data: rows })).text()).toBe('')
  })
})

describe('useTableSort', () => {
  it('activates a column and flips its direction on each click, telling the app', () => {
    const onChange = vi.fn()
    const sort = withSetup(() => useTableSort(['name', 'n'], onChange))
    expect(sort.value.name).toMatchObject({ isActive: false, direction: 'asc' })
    sort.value.name.onClick()
    expect(sort.value.name).toMatchObject({ isActive: true, direction: 'desc' })
    expect(onChange).toHaveBeenLastCalledWith('name', 'desc')
    sort.value.n.onClick()
    expect(sort.value.name.isActive).toBe(false)
    expect(sort.value.n).toMatchObject({ isActive: true, direction: 'desc' })
    // A column keeps its own direction.
    sort.value.name.onClick()
    expect(sort.value.name.direction).toBe('asc')
  })

  it('works without a listener', () => {
    const sort = withSetup(() => useTableSort(['name']))
    sort.value.name.onClick()
    expect(sort.value.name.isActive).toBe(true)
  })
})

describe('useTableSelection', () => {
  it('selects rows by key against the keys it is given, telling the app', async () => {
    const keys = ref(['a', 'b'])
    const onChange = vi.fn()
    const selection = withSetup(() => useTableSelection(keys, onChange))
    selection.value.row('a').onChange()
    expect(selection.value.isSelected('a')).toBe(true)
    expect(selection.value.all).toMatchObject({ checked: false, indeterminate: true })
    expect(onChange).toHaveBeenLastCalledWith(['a'])
    keys.value = ['a']
    await nextTick()
    expect(selection.value.all).toMatchObject({ checked: true, indeterminate: false })
    selection.value.clear()
    expect(selection.value.selected).toEqual([])
  })

  it('selects all, and works without a listener', () => {
    const selection = withSetup(() => useTableSelection(() => [1, 2]))
    selection.value.all.onChange()
    expect(selection.value.selected).toEqual([1, 2])
  })
})

describe('useTablePagination', () => {
  it('starts at its defaults, and a new size goes back to the first page', () => {
    const pagination = withSetup(() =>
      useTablePagination({ defaultPage: 2, defaultRowsPerPage: 5 })
    )
    expect(pagination.value).toMatchObject({ page: 2, rowsPerPage: 5 })
    pagination.value.onPageChange(3)
    expect(pagination.value.page).toBe(3)
    pagination.value.onRowsPerPageChange(25)
    expect(pagination.value).toMatchObject({ page: 0, rowsPerPage: 25 })
    expect(withSetup(() => useTablePagination()).value).toMatchObject({ page: 0, rowsPerPage: 10 })
  })
})
