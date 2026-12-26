'use client'

import { PaginationItem } from '#src/Pagination'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { themeDefault } from '@gild-ui/core/theme'
import { tablePaginationActionsStyles } from '@gild-ui/shared/styles/TablePagination'
import { tablePaginationButtons } from '@gild-ui/shared/logic/TablePaginationActions'
import type { TablePaginationActionsProps } from '@gild-ui/react-core/Table/TablePaginationActions/TablePaginationActions.types'

export type { TablePaginationActionsProps } from '@gild-ui/react-core/Table/TablePaginationActions/TablePaginationActions.types'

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
  const buttons = tablePaginationButtons({
    count,
    page,
    rowsPerPage,
    disabled,
    shouldShowFirstButton,
    shouldShowLastButton,
  })

  return (
    <ActionsRoot style={style} className={className} {...rest}>
      {buttons.map((button) => (
        <PaginationItem
          key={button.type}
          type={button.type}
          size={size}
          disabled={button.disabled}
          onClick={() => onPageChange(button.page)}
          aria-label={getItemAriaLabel(button.type)}
        />
      ))}
    </ActionsRoot>
  )
}
