import { describe, expect, it } from 'vitest'
import {
  defaultTableDisplayedRowsLabel,
  defaultTablePaginationItemAriaLabel,
  hasTableRowsPerPageSelector,
  nextTableRowsPerPage,
  TABLE_PAGINATION_COL_SPAN,
  TABLE_ROWS_PER_PAGE_ARIA_LABEL,
  TABLE_ROWS_PER_PAGE_LABEL,
  TABLE_ROWS_PER_PAGE_OPTIONS,
  tableDisplayedRows,
  tablePaginationActionsState,
  tablePaginationActionsStyles,
  tablePaginationToolbarStyles,
  tableRowsPerPageOptions,
} from './TablePagination'

describe('the labels of TablePagination', () => {
  it('has its defaults', () => {
    expect(TABLE_ROWS_PER_PAGE_OPTIONS).toEqual([10, 25, 50, 100])
    expect(TABLE_ROWS_PER_PAGE_LABEL).toBe('Rows per page:')
    expect(TABLE_ROWS_PER_PAGE_ARIA_LABEL).toBe('Rows per page')
    expect(TABLE_PAGINATION_COL_SPAN).toBe(1000)
  })

  it('says the range shown, and an unknown count', () => {
    expect(defaultTableDisplayedRowsLabel({ from: 1, to: 10, count: 57, page: 0 })).toBe(
      '1-10 of 57'
    )
    expect(defaultTableDisplayedRowsLabel({ from: 11, to: 20, count: -1, page: 1 })).toBe(
      '11-20 of more than 20'
    )
  })

  it('names each nav button', () => {
    expect(defaultTablePaginationItemAriaLabel('next')).toBe('Go to next page')
  })
})

describe('the rows-per-page selector', () => {
  it('turns numbers into options, and is hidden below two', () => {
    const options = tableRowsPerPageOptions([5, { label: 'All', value: -1 }])
    expect(options).toEqual([
      { label: '5', value: 5 },
      { label: 'All', value: -1 },
    ])
    expect(hasTableRowsPerPageSelector(options)).toBe(true)
    expect(hasTableRowsPerPageSelector([10])).toBe(false)
  })

  it('cycles to the next choice, and from the last to the first', () => {
    const options = tableRowsPerPageOptions([5, 10, 25])
    expect(nextTableRowsPerPage(options, 5)).toBe(10)
    expect(nextTableRowsPerPage(options, 25)).toBe(5)
    // A size that is no choice moves to the first.
    expect(nextTableRowsPerPage(options, 7)).toBe(5)
  })
})

describe('the paging maths', () => {
  it('shows the rows of the page, one-based', () => {
    expect(tableDisplayedRows({ count: 57, page: 0, rowsPerPage: 10 })).toEqual({
      from: 1,
      to: 10,
      count: 57,
      page: 0,
    })
    expect(tableDisplayedRows({ count: 57, page: 5, rowsPerPage: 10 })).toMatchObject({
      from: 51,
      to: 57,
    })
    expect(tableDisplayedRows({ count: 0, page: 0, rowsPerPage: 10 })).toMatchObject({
      from: 0,
      to: 0,
    })
    expect(tableDisplayedRows({ count: -1, page: 1, rowsPerPage: 10 })).toMatchObject({
      from: 11,
      to: 20,
    })
    expect(tableDisplayedRows({ count: 57, page: 0, rowsPerPage: -1 })).toMatchObject({
      to: 57,
    })
  })

  it('turns off the buttons at the ends', () => {
    expect(tablePaginationActionsState({ count: 57, page: 0, rowsPerPage: 10 })).toEqual({
      lastPage: 5,
      isBackwardDisabled: true,
      isNextDisabled: false,
      isLastDisabled: false,
    })
    expect(tablePaginationActionsState({ count: 57, page: 5, rowsPerPage: 10 })).toMatchObject({
      isBackwardDisabled: false,
      isNextDisabled: true,
      isLastDisabled: true,
    })
  })

  it('keeps next on and last off when the count is unknown, and all off when disabled', () => {
    expect(tablePaginationActionsState({ count: -1, page: 3, rowsPerPage: 10 })).toMatchObject({
      isNextDisabled: false,
      isLastDisabled: true,
    })
    expect(
      tablePaginationActionsState({ count: 57, page: 2, rowsPerPage: 10, disabled: true })
    ).toMatchObject({ isBackwardDisabled: true, isNextDisabled: true, isLastDisabled: true })
    expect(tablePaginationActionsState({ count: 57, page: 0, rowsPerPage: -1 }).lastPage).toBe(0)
  })

  it('lays out its toolbar and its buttons in rows', () => {
    expect(tablePaginationToolbarStyles).toMatchObject({ display: 'flex', flexWrap: 'wrap' })
    expect(tablePaginationActionsStyles).toMatchObject({ display: 'inline-flex', flexShrink: 0 })
  })
})
