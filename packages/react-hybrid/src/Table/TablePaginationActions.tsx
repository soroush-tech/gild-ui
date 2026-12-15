'use client'

import type { ComponentType } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { tablePaginationButtons } from '@gild-ui/shared/logic/TablePaginationActions'
import { BaseView } from '../base'
import { useTheme } from '../engine/styleEngine'
import { PaginationItem } from '../Pagination'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { tablePaginationActionsStyles } from './Table.styles'
import type { TablePaginationActionsProps } from '../../../react/src/Table/TablePaginationActions/TablePaginationActions.types'

const ActionsRoot = styled(BaseView, {
  name: 'TablePaginationActions',
  label: 'TablePaginationActions',
})(tablePaginationActionsStyles) as unknown as ComponentType<Record<string, unknown>>

/**
 * The first / previous / next / last buttons inside `TablePagination`: `PaginationItem`s, each off at
 * its end of the pages, from `count`, `page` and `rowsPerPage`. Its props are `@gild-ui/react`'s.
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
    <ActionsRoot {...rest} {...mergeOverrides({ style, className })}>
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
