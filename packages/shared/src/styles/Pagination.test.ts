import { describe, expect, it } from 'vitest'
import {
  defaultPaginationItemAriaLabel,
  isPaginationEllipsis,
  PAGINATION_ARIA_LABEL,
  paginationListStyles,
  paginationRange,
  paginationShouldForwardProp,
  paginationSystemProps,
  type PaginationRangeItem,
} from './Pagination'

const shape = (items: PaginationRangeItem[]) =>
  items.map((item) => (item.type === 'page' ? item.page : item.type))

describe('the range of Pagination', () => {
  it('shows every page with previous and next when the count is small', () => {
    expect(shape(paginationRange({ count: 3, page: 1 }))).toEqual(['previous', 1, 2, 3, 'next'])
  })

  it('collapses the middle with ellipses on both sides', () => {
    expect(shape(paginationRange({ count: 11, page: 6 }))).toEqual([
      'previous',
      1,
      'start-ellipsis',
      5,
      6,
      7,
      'end-ellipsis',
      11,
      'next',
    ])
  })

  it('honours siblingCount and boundaryCount', () => {
    expect(shape(paginationRange({ count: 11, page: 6, siblingCount: 0 }))).toEqual([
      'previous',
      1,
      'start-ellipsis',
      6,
      'end-ellipsis',
      11,
      'next',
    ])
    expect(shape(paginationRange({ count: 11, page: 6, boundaryCount: 2 }))).toEqual([
      'previous',
      1,
      2,
      'start-ellipsis',
      5,
      6,
      7,
      'end-ellipsis',
      10,
      11,
      'next',
    ])
  })

  it('shows plain pages instead of ellipses when the range just fits', () => {
    expect(shape(paginationRange({ count: 7, page: 4 }))).toEqual([
      'previous',
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      'next',
    ])
    expect(shape(paginationRange({ count: 2, page: 1 }))).toEqual(['previous', 1, 2, 'next'])
  })

  it('has only disabled controls when there are no pages', () => {
    const items = paginationRange({ count: 0, page: 1 })
    expect(shape(items)).toEqual(['previous', 'next'])
    expect(items.every((item) => item.isDisabled)).toBe(true)
  })

  it('adds first and last, and leaves out previous and next, by the flags', () => {
    expect(
      shape(
        paginationRange({
          count: 5,
          page: 1,
          shouldShowFirstButton: true,
          shouldShowLastButton: true,
          shouldHidePrevButton: true,
          shouldHideNextButton: true,
        })
      )
    ).toEqual(['first', 1, 2, 3, 4, 5, 'last'])
  })

  it('selects the current page, and points each control at its page', () => {
    const items = paginationRange({
      count: 5,
      page: 3,
      shouldShowFirstButton: true,
      shouldShowLastButton: true,
    })
    expect(items.filter((item) => item.isSelected)).toEqual([
      { type: 'page', page: 3, isSelected: true, isDisabled: false },
    ])
    expect(items.filter((item) => item.type !== 'page')).toEqual([
      { type: 'first', page: 1, isSelected: false, isDisabled: false },
      { type: 'previous', page: 2, isSelected: false, isDisabled: false },
      { type: 'next', page: 4, isSelected: false, isDisabled: false },
      { type: 'last', page: 5, isSelected: false, isDisabled: false },
    ])
  })

  it('disables the backward controls on the first page and the forward ones on the last', () => {
    const at = (page: number) =>
      Object.fromEntries(
        paginationRange({ count: 5, page, shouldShowFirstButton: true, shouldShowLastButton: true })
          .filter((item) => item.type !== 'page')
          .map((item) => [item.type, item.isDisabled])
      )
    expect(at(1)).toEqual({ first: true, previous: true, next: false, last: false })
    expect(at(5)).toEqual({ first: false, previous: false, next: true, last: true })
  })

  it('disables every item when disabled, and an ellipsis always', () => {
    expect(
      paginationRange({ count: 5, page: 3, disabled: true }).every((item) => item.isDisabled)
    ).toBe(true)
    const ellipsis = paginationRange({ count: 11, page: 6 }).find(
      (item) => item.type === 'end-ellipsis'
    )
    expect(ellipsis).toEqual({
      type: 'end-ellipsis',
      page: null,
      isSelected: false,
      isDisabled: true,
    })
  })
})

describe('the parts of Pagination', () => {
  it('tells an ellipsis from the items one presses', () => {
    expect(isPaginationEllipsis('start-ellipsis')).toBe(true)
    expect(isPaginationEllipsis('end-ellipsis')).toBe(true)
    expect(isPaginationEllipsis('page')).toBe(false)
    expect(isPaginationEllipsis('next')).toBe(false)
  })

  it('names each item, and the landmark', () => {
    expect(defaultPaginationItemAriaLabel('page', 3, false)).toBe('Go to page 3')
    expect(defaultPaginationItemAriaLabel('page', 2, true)).toBe('page 2')
    expect(defaultPaginationItemAriaLabel('next', 4, false)).toBe('Go to next page')
    expect(PAGINATION_ARIA_LABEL).toBe('pagination navigation')
  })

  it('lays the list out as a wrapping row with no marks', () => {
    expect(paginationListStyles).toMatchObject({
      display: 'flex',
      flexWrap: 'wrap',
      listStyle: 'none',
      margin: 0,
      padding: 0,
    })
  })

  it('keeps the style props off the element', () => {
    expect(paginationShouldForwardProp('m')).toBe(false)
    expect(paginationShouldForwardProp('aria-label')).toBe(true)
    expect(paginationSystemProps).toHaveLength(1)
  })
})
