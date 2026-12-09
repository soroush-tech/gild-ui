import { tablePaginationButtons } from './TablePaginationActions'

const paging = { count: 100, rowsPerPage: 10, disabled: false }

describe('tablePaginationButtons', () => {
  it('is previous and next, each going a page along', () => {
    expect(
      tablePaginationButtons({
        ...paging,
        page: 4,
        shouldShowFirstButton: false,
        shouldShowLastButton: false,
      })
    ).toEqual([
      { type: 'previous', disabled: false, page: 3 },
      { type: 'next', disabled: false, page: 5 },
    ])
  })

  it('adds first and last when shown, off at their ends', () => {
    expect(
      tablePaginationButtons({
        ...paging,
        page: 0,
        shouldShowFirstButton: true,
        shouldShowLastButton: true,
      })
    ).toEqual([
      { type: 'first', disabled: true, page: 0 },
      { type: 'previous', disabled: true, page: -1 },
      { type: 'next', disabled: false, page: 1 },
      { type: 'last', disabled: false, page: 9 },
    ])
  })

  it('turns every button off when disabled', () => {
    const buttons = tablePaginationButtons({
      ...paging,
      page: 4,
      disabled: true,
      shouldShowFirstButton: true,
      shouldShowLastButton: true,
    })
    expect(buttons.map((button) => button.disabled)).toEqual([true, true, true, true])
  })
})
