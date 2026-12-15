'use client'

import type { ComponentType } from 'react'
import {
  defaultTableDisplayedRowsLabel,
  defaultTablePaginationItemAriaLabel,
  hasTableRowsPerPageSelector,
  TABLE_PAGINATION_COL_SPAN,
  TABLE_ROWS_PER_PAGE_ARIA_LABEL,
  TABLE_ROWS_PER_PAGE_LABEL,
  TABLE_ROWS_PER_PAGE_OPTIONS,
  tableDisplayedRows,
  tableRowsPerPageOptions,
} from '@gild-ui/shared/styles/TablePagination'
import { BaseView } from '../base'
import { NativeSelect } from '../NativeSelect'
import { styled } from '../style/styled'
import { Typography } from '../Typography'
import { tablePaginationToolbarStyles } from './Table.styles'
import { TableCell } from './TableCell'
import { TablePaginationActions } from './TablePaginationActions'
import type { TablePaginationProps } from '../../../react/src/Table/TablePagination/TablePagination.types'

// The root: the cell, so the theme's `root`, `style` and `className` are one element.
const PaginationCell = styled(TableCell, { name: 'TablePagination', label: 'TablePagination' })()

const Toolbar = styled(BaseView, { label: 'TablePaginationToolbar' })(
  tablePaginationToolbarStyles
) as unknown as ComponentType<Record<string, unknown>>

/**
 * A `TableCell`-based pagination control for `TableFooter > TableRow`: the rows-per-page choice (a
 * `NativeSelect`), the displayed rows and the nav buttons. Controlled only - the consumer owns `page`
 * and `rowsPerPage`. Its props are `@gild-ui/react`'s.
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
