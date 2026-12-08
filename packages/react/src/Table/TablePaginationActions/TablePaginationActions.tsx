'use client'

import { PaginationItem } from '../../Pagination'
import { styled } from '../../style/styled'
import { useTheme } from '../../styleEngine'
import { themeDefault } from '@gild-ui/core/theme'
import {
  tablePaginationActionsState,
  tablePaginationActionsStyles,
} from '@gild-ui/shared/styles/TablePagination'
import type { TablePaginationActionsProps } from './TablePaginationActions.types'

export type { TablePaginationActionsProps } from './TablePaginationActions.types'

const ActionsRoot = styled('div', {
  name: 'TablePaginationActions',
  label: 'TablePaginationActions',
})(tablePaginationActionsStyles)

/**
 * The first / previous / next / last button cluster inside `TablePagination`.
 * Composes `PaginationItem`'s nav types; boundary state is derived from
 * `count` / `page` / `rowsPerPage`.
 */
export function TablePaginationActions({
  count,
  page,
  rowsPerPage,
  onPageChange,
  getItemAriaLabel,
  disabled = false,
  shouldShowFirstButton = false,
  shouldShowLastButton = false,
  size: sizeProp,
  style,
  className,
  ...rest
}: Readonly<TablePaginationActionsProps>) {
  const theme = useTheme()
  const size = sizeProp ?? themeDefault(theme, 'compactSize', 'sm')
  const { lastPage, isBackwardDisabled, isNextDisabled, isLastDisabled } =
    tablePaginationActionsState({ count, page, rowsPerPage, disabled })

  return (
    <ActionsRoot style={style} className={className} {...rest}>
      {shouldShowFirstButton && (
        <PaginationItem
          type="first"
          size={size}
          disabled={isBackwardDisabled}
          onClick={() => onPageChange(0)}
          aria-label={getItemAriaLabel('first')}
        />
      )}
      <PaginationItem
        type="previous"
        size={size}
        disabled={isBackwardDisabled}
        onClick={() => onPageChange(page - 1)}
        aria-label={getItemAriaLabel('previous')}
      />
      <PaginationItem
        type="next"
        size={size}
        disabled={isNextDisabled}
        onClick={() => onPageChange(page + 1)}
        aria-label={getItemAriaLabel('next')}
      />
      {shouldShowLastButton && (
        <PaginationItem
          type="last"
          size={size}
          disabled={isLastDisabled}
          onClick={() => onPageChange(lastPage)}
          aria-label={getItemAriaLabel('last')}
        />
      )}
    </ActionsRoot>
  )
}
