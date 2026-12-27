import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { tablePaginationButtons } from '@gild-ui/shared/logic/TablePaginationActions'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { TablePaginationActionsProps } from '@gild-ui/react-core/Table/TablePaginationActions/TablePaginationActions.types'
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
