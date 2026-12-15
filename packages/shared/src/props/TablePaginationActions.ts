import type { ComponentConfig } from '../theme/themes'
import type { PaginationItemSize } from './PaginationItem'

export type TablePaginationActionType = 'first' | 'previous' | 'next' | 'last'

/** What the paging of a table is: its rows, its page and the size of a page. */
export interface TablePagingProps {
  /** Total number of rows; `-1` = unknown (server-side pagination). */
  count: number
  /** Zero-based current page. */
  page: number
  /** Rows per page; `-1` = all rows. */
  rowsPerPage: number
}

/**
 * TablePaginationActions' own props: the paging and its buttons. Each platform adds the attributes of
 * its element, `style`, and how a page is chosen (`onPageChange` of React, the `pageChange` emit and
 * `v-model:page` of Vue).
 */
export interface TablePaginationActionsOwnProps extends TablePagingProps {
  /** Accessible name per nav button - important for screen readers. */
  getItemAriaLabel: (type: TablePaginationActionType) => string
  /** Disables all buttons. Default: `false`. */
  disabled?: boolean
  shouldShowFirstButton?: boolean
  shouldShowLastButton?: boolean
  /** Button density - resolves against `theme.sizes`. Default: `'sm'`. */
  size?: PaginationItemSize
}

/** The resolved props TablePaginationActions's styled elements receive - what `ownerState` exposes. */
export type TablePaginationActionsOwnerState = Record<string, unknown>

/** The slots of TablePaginationActions a theme can style with `styleOverrides`. */
export type TablePaginationActionsSlot = 'root'

/** What `theme.components.TablePaginationActions` takes. */
export type TablePaginationActionsThemeConfig = ComponentConfig<
  TablePaginationActionsOwnerState,
  TablePaginationActionsSlot
>
