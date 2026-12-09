import { tablePaginationActionsState } from '../styles/TablePagination'

/** A button of the actions of a table's pagination: what it is, whether it is off, the page it goes to. */
export interface TablePaginationButton {
  type: 'first' | 'previous' | 'next' | 'last'
  disabled: boolean
  page: number
}

/**
 * The buttons of the actions of a table's pagination, in their order: first (when shown), previous,
 * next and last (when shown), each off at its end of the pages.
 */
export function tablePaginationButtons({
  count,
  page,
  rowsPerPage,
  disabled,
  shouldShowFirstButton,
  shouldShowLastButton,
}: {
  count: number
  page: number
  rowsPerPage: number
  disabled: boolean
  shouldShowFirstButton: boolean
  shouldShowLastButton: boolean
}): TablePaginationButton[] {
  const { lastPage, isBackwardDisabled, isNextDisabled, isLastDisabled } =
    tablePaginationActionsState({ count, page, rowsPerPage, disabled })
  const buttons: TablePaginationButton[] = [
    { type: 'previous', disabled: isBackwardDisabled, page: page - 1 },
    { type: 'next', disabled: isNextDisabled, page: page + 1 },
  ]
  if (shouldShowFirstButton)
    buttons.unshift({ type: 'first', disabled: isBackwardDisabled, page: 0 })
  if (shouldShowLastButton) buttons.push({ type: 'last', disabled: isLastDisabled, page: lastPage })
  return buttons
}
