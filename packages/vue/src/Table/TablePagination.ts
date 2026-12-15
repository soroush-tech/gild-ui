import { defineComponent, h, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { NativeSelect } from '../NativeSelect'
import { Typography } from '../Typography'
import { TableCell } from './TableCell'
import { TablePaginationActions } from './TablePaginationActions'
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
import type {
  TablePaginationEmits,
  TablePaginationProps,
  TablePaginationSlots,
} from './TablePagination.types'

// The root: the cell, so the theme's `root`, `style` and `class` are one element.
const PaginationCell = styled(TableCell, { name: 'TablePagination', label: 'TablePagination' })()

const Toolbar = styled('div', { label: 'TablePaginationToolbar' })(tablePaginationToolbarStyles)

const caption = (content: () => unknown) =>
  h(Typography, { variant: 'caption', color: 'secondary', as: 'span' }, content)

/**
 * A `TableCell`-based pagination control for `TableFooter > TableRow`: the rows-per-page selector, the
 * displayed rows and the nav buttons. Controlled - `v-model:page` and `v-model:rowsPerPage`, or the
 * `pageChange` and `rowsPerPageChange` emits.
 */
export const TablePagination = defineComponent<
  TablePaginationProps,
  TablePaginationEmits,
  string,
  SlotsType<TablePaginationSlots>
>(
  (props, { attrs, emit, slots }) => {
    const choosePage = (page: number) => {
      emit('update:page', page)
      emit('pageChange', page)
    }
    const chooseRowsPerPage = (value: string | number) => {
      const rowsPerPage = Number(value)
      emit('update:rowsPerPage', rowsPerPage)
      emit('rowsPerPageChange', rowsPerPage)
    }
    return () => {
      const { count, page, rowsPerPage } = props
      const disabled = props.disabled ?? false
      const selectOptions = tableRowsPerPageOptions(
        props.rowsPerPageOptions ?? TABLE_ROWS_PER_PAGE_OPTIONS
      )
      const hasRowsPerPageSelector = hasTableRowsPerPageSelector(selectOptions)
      const displayedRowsLabel = props.displayedRowsLabel ?? defaultTableDisplayedRowsLabel
      // The attributes of the cell, read as values: the engine takes `style` as a sheet entry.
      const {
        class: className,
        colspan,
        colSpan,
        ...attributes
      }: Readonly<Record<string, unknown>> = attrs
      return h(
        PaginationCell,
        {
          variant: 'footer',
          as: props.as,
          colspan: colspan ?? colSpan ?? TABLE_PAGINATION_COL_SPAN,
          ...attributes,
          ...mergeOverrides({ style: props.style, class: className }),
        },
        () =>
          h(Toolbar, () => [
            hasRowsPerPageSelector &&
              caption(() => slots.rowsPerPageLabel?.() ?? TABLE_ROWS_PER_PAGE_LABEL),
            hasRowsPerPageSelector &&
              h(NativeSelect, {
                variant: 'text',
                size: 'sm',
                minWidth: 0,
                options: selectOptions,
                value: rowsPerPage,
                disabled,
                onChange: chooseRowsPerPage,
                selectProps: { 'aria-label': TABLE_ROWS_PER_PAGE_ARIA_LABEL },
              }),
            caption(() => displayedRowsLabel(tableDisplayedRows({ count, page, rowsPerPage }))),
            h(TablePaginationActions, {
              count,
              page,
              rowsPerPage,
              onPageChange: choosePage,
              getItemAriaLabel: props.getItemAriaLabel ?? defaultTablePaginationItemAriaLabel,
              disabled,
              shouldShowFirstButton: props.shouldShowFirstButton ?? false,
              shouldShowLastButton: props.shouldShowLastButton ?? false,
            }),
          ])
      )
    }
  },
  {
    name: 'TablePagination',
    inheritAttrs: false,
    props: {
      count: null,
      page: null,
      rowsPerPage: null,
      ...declare('rowsPerPageOptions', 'getItemAriaLabel', 'displayedRowsLabel', 'as', 'style'),
      disabled: flag,
      shouldShowFirstButton: flag,
      shouldShowLastButton: flag,
    },
    emits: {
      pageChange: () => true,
      rowsPerPageChange: () => true,
      'update:page': () => true,
      'update:rowsPerPage': () => true,
    },
    slots: {},
  }
)
