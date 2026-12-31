import type { ComponentType } from 'react'
import type { ViewProps } from 'react-native'
import { at, state } from '@umber-style/react-native'
import { styled } from '@gild-ui/react-core/style/styled'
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
  tableRowsPerPageOptions,
} from '@gild-ui/shared/styles/TablePagination'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { TablePaginationProps } from '@gild-ui/react-core/Table/TablePagination/TablePagination.types'
import { Typography } from '../Typography'
import { Icon } from '../Icon'
import { TableCell } from './TableCell.native'
import { TablePaginationActions } from './TablePaginationActions.native'

// The phone's TablePagination, over the same props as the web's: the footer cell across its row, with
// the rows-per-page choice, the displayed rows and the nav buttons in a row that wraps. A phone has no
// `<select>`: the rows-per-page choice is a pressable that shows the current size and moves to the next
// option on each press, from the last back to the first.

// The root: the cell, so the theme's `root`, `style` and `className` are one element.
const PaginationCell = styled(TableCell, {
  name: 'TablePagination',
  label: 'TablePagination',
})() as ComponentType<Record<string, unknown>>

const Toolbar = styled('div', { label: 'TablePaginationToolbar' })(
  ({ theme }: { theme: StyleTheme }) => ({
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    // The web's `rem`.
    gap: theme.space[2],
  })
)

const RowsPerPage = styled('button', { label: 'TablePaginationRowsPerPage' })<
  Pick<ViewProps, 'accessibilityValue'>
>(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.space[0.5],
  ...at(state('pressed'), { opacity: 0.75 }),
  ...at(state('disabled'), { opacity: 0.5 }),
}))

/**
 * A `TableCell`-based pagination control for `TableFooter > TableRow`. Controlled only - the consumer
 * owns `page` and `rowsPerPage`.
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
  ...rest
}: Readonly<TablePaginationProps>) {
  const options = tableRowsPerPageOptions(rowsPerPageOptions)
  const current = options.find((option) => Number(option.value) === rowsPerPage)
  const currentLabel = current?.label ?? String(rowsPerPage)
  return (
    <PaginationCell variant="footer" colSpan={colSpan} {...rest}>
      <Toolbar>
        {hasTableRowsPerPageSelector(options) && (
          <Typography variant="caption" color="secondary" as="span">
            {rowsPerPageLabel}
          </Typography>
        )}
        {hasTableRowsPerPageSelector(options) && (
          <RowsPerPage
            role="button"
            aria-label={TABLE_ROWS_PER_PAGE_ARIA_LABEL}
            accessibilityValue={{ text: currentLabel }}
            disabled={disabled}
            onClick={() => onRowsPerPageChange?.(nextTableRowsPerPage(options, rowsPerPage))}
          >
            <Typography variant="caption" as="span">
              {currentLabel}
            </Typography>
            <Icon name="expand_more" size={16} />
          </RowsPerPage>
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
