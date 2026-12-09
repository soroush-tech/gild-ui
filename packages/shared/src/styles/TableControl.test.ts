import { describe, expect, it, vi } from 'vitest'
import {
  defaultTableSortFunction,
  initialTableSortDirections,
  nextTableSortDirection,
  tableSelectionOf,
  tableSortMap,
  tableVisibleRows,
  toggleTableKey,
} from './TableControl'

const rows = [
  { name: 'b', n: 2 },
  { name: 'a', n: 3 },
  { name: 'c', n: 1 },
]

describe('the sort of a table', () => {
  it('starts every column ascending, and flips a direction', () => {
    expect(initialTableSortDirections(['name', 'n'])).toEqual({ name: 'asc', n: 'asc' })
    expect(nextTableSortDirection('asc')).toBe('desc')
    expect(nextTableSortDirection('desc')).toBe('asc')
  })

  it('maps each column to its state, and a click to the direction it turns to', () => {
    const choose = vi.fn()
    const map = tableSortMap({ name: 'asc', n: 'desc' } as const, 'n', choose)
    expect(map.name).toMatchObject({ isActive: false, direction: 'asc' })
    expect(map.n).toMatchObject({ isActive: true, direction: 'desc' })
    map.name.onClick()
    expect(choose).toHaveBeenCalledWith('name', 'desc')
    map.n.onClick()
    expect(choose).toHaveBeenCalledWith('n', 'asc')
  })

  it('compares two rows by a column', () => {
    expect(defaultTableSortFunction(rows[0], rows[1], 'name')).toBe(1)
    expect(defaultTableSortFunction(rows[1], rows[0], 'name')).toBe(-1)
    expect(defaultTableSortFunction(rows[0], rows[0], 'name')).toBe(0)
  })
})

describe('the visible rows', () => {
  const sortBy = (key: 'name' | 'n', direction: 'asc' | 'desc') =>
    tableSortMap({ name: 'asc', n: 'asc', [key]: direction }, key, () => {})

  it('are the data as it is, without a sort or a page', () => {
    expect(tableVisibleRows(rows)).toEqual(rows)
    expect(
      tableVisibleRows(
        rows,
        tableSortMap({ name: 'asc' }, null, () => {})
      )
    ).toEqual(rows)
  })

  it('are sorted by the active column, either way, or by a function of their own', () => {
    expect(tableVisibleRows(rows, sortBy('name', 'asc')).map((row) => row.name)).toEqual([
      'a',
      'b',
      'c',
    ])
    expect(tableVisibleRows(rows, sortBy('n', 'desc')).map((row) => row.n)).toEqual([3, 2, 1])
    const byLength = vi.fn(() => 0)
    tableVisibleRows(rows, sortBy('name', 'asc'), undefined, byLength)
    expect(byLength).toHaveBeenCalledWith(expect.anything(), expect.anything(), 'name')
    expect(rows.map((row) => row.name)).toEqual(['b', 'a', 'c'])
  })

  it('are the page asked for, clamped, or all of them', () => {
    expect(tableVisibleRows(rows, undefined, { page: 1, rowsPerPage: 2 })).toEqual([rows[2]])
    expect(tableVisibleRows(rows, undefined, { page: 9, rowsPerPage: 2 })).toEqual([rows[2]])
    expect(tableVisibleRows(rows, undefined, { page: -1, rowsPerPage: 2 })).toHaveLength(2)
    expect(tableVisibleRows(rows, undefined, { page: 3, rowsPerPage: -1 })).toHaveLength(3)
    expect(tableVisibleRows([], undefined, { page: 2, rowsPerPage: 5 })).toEqual([])
  })
})

describe('the selection of rows', () => {
  it('toggles a key in and out', () => {
    expect(toggleTableKey([1, 2], new Set([1, 2]), 1)).toEqual([2])
    expect(toggleTableKey([1], new Set([1]), 3)).toEqual([1, 3])
  })

  it('selects all, some or none against the full list of keys', () => {
    const update = vi.fn()
    const none = tableSelectionOf(['a', 'b'], [], update)
    expect(none.all).toMatchObject({ checked: false, indeterminate: false })
    none.all.onChange()
    expect(update).toHaveBeenLastCalledWith(['a', 'b'])

    const some = tableSelectionOf(['a', 'b'], ['a', 'gone'], update)
    expect(some.all).toMatchObject({ checked: false, indeterminate: true })
    expect(some.isSelected('a')).toBe(true)
    expect(some.row('b')).toMatchObject({ checked: false })
    some.row('b').onChange()
    expect(update).toHaveBeenLastCalledWith(['a', 'gone', 'b'])

    const all = tableSelectionOf(['a', 'b'], ['a', 'b'], update)
    expect(all.all).toMatchObject({ checked: true, indeterminate: false })
    all.all.onChange()
    expect(update).toHaveBeenLastCalledWith([])
    all.clear()
    expect(update).toHaveBeenCalledTimes(4)
  })

  it('selects nothing of no keys', () => {
    expect(tableSelectionOf([], [], () => {}).all.checked).toBe(false)
  })
})
