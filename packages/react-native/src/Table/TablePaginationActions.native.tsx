import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '../../../react/src/style/styled'
import { useTheme } from '../../../react/src/styleEngine'
import { tablePaginationActionsState } from '@gild-ui/shared/styles/TablePagination'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { TablePaginationActionsProps } from '../../../react/src/Table/TablePaginationActions/TablePaginationActions.types'
import { PaginationItem } from '../Pagination/PaginationItem.native'

// The phone's TablePaginationActions, over the same props as the web's: a row of the phone's
// `PaginationItem`s, the nav buttons, off at the ends.

const ActionsRoot = styled('div', {
  name: 'TablePaginationActions',
  label: 'TablePaginationActions',
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  // The web's quarter of a `rem`.
  gap: theme.space[0.5],
  flexShrink: 0,
}))

/** The first / previous / next / last button cluster inside `TablePagination`. */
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
    <ActionsRoot {...rest} {...mergeOverrides({ style, className })}>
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
