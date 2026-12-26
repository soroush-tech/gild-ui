'use client'

import { NativeSelect } from '#src/NativeSelect'
import { Typography } from '@gild-ui/react-core/Typography'
import { TableCell } from '../TableCell'
import { TablePaginationActions } from '../TablePaginationActions'
import { styled } from '@gild-ui/react-core/style/styled'
import {
  defaultTableDisplayedRowsLabel,
  defaultTablePaginationItemAriaLabel,
  hasTableRowsPerPageSelector,
  TABLE_PAGINATION_COL_SPAN,
  TABLE_ROWS_PER_PAGE_ARIA_LABEL,
  TABLE_ROWS_PER_PAGE_LABEL,
  TABLE_ROWS_PER_PAGE_OPTIONS,
  tableDisplayedRows,
  tablePaginationToolbarStyles,
  tableRowsPerPageOptions,
} from '@gild-ui/shared/styles/TablePagination'
import type { TablePaginationProps } from '@gild-ui/react-core/Table/TablePagination/TablePagination.types'

export type { TablePaginationProps } from '@gild-ui/react-core/Table/TablePagination/TablePagination.types'

// The root: the cell, so the theme's `root`, `style` and `className` are one element.
const PaginationCell = styled(TableCell, { name: 'TablePagination', label: 'TablePagination' })()

const Toolbar = styled('div', { label: 'TablePaginationToolbar' })(tablePaginationToolbarStyles)

/**
 * A `TableCell`-based pagination control for `TableFooter > TableRow`.
 * Controlled only - the consumer owns `page` and `rowsPerPage`.
 */
export function TablePagination({
  count,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = TABLE_ROWS_PER_PAGE_OPTIONS,
  disabled = false,
  shouldShowFirstButton = false,
  shouldShowLastButton = false,
  rowsPerPageLabel = TABLE_ROWS_PER_PAGE_LABEL,
  displayedRowsLabel = defaultTableDisplayedRowsLabel,
  getItemAriaLabel = defaultTablePaginationItemAriaLabel,
  colSpan = TABLE_PAGINATION_COL_SPAN,
  as,
  style,
  className,
  ...rest
}: Readonly<TablePaginationProps>) {
  const selectOptions = tableRowsPerPageOptions(rowsPerPageOptions)
  const hasRowsPerPageSelector = hasTableRowsPerPageSelector(selectOptions)

  return (
    <PaginationCell
      variant="footer"
      as={as}
      colSpan={colSpan}
      style={style}
      className={className}
      {...rest}
    >
      <Toolbar>
        {hasRowsPerPageSelector && (
          <Typography variant="caption" color="secondary" as="span">
            {rowsPerPageLabel}
          </Typography>
        )}
        {hasRowsPerPageSelector && (
          <NativeSelect
            variant="text"
            size="sm"
            minWidth={0}
            options={selectOptions}
            value={rowsPerPage}
            disabled={disabled}
            onChange={(value) => onRowsPerPageChange?.(Number(value))}
            selectProps={{ 'aria-label': TABLE_ROWS_PER_PAGE_ARIA_LABEL }}
          />
        )}
        <Typography variant="caption" color="secondary" as="span">
          {displayedRowsLabel(tableDisplayedRows({ count, page, rowsPerPage }))}
        </Typography>
        <TablePaginationActions
          count={count}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={onPageChange}
          getItemAriaLabel={getItemAriaLabel}
          disabled={disabled}
          shouldShowFirstButton={shouldShowFirstButton}
          shouldShowLastButton={shouldShowLastButton}
        />
      </Toolbar>
    </PaginationCell>
  )
}
