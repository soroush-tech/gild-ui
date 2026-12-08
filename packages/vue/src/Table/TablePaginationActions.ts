import { defineComponent, h, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { PaginationItem } from '../Pagination/PaginationItem'
import {
  tablePaginationActionsState,
  tablePaginationActionsStyles,
} from '@gild-ui/shared/styles/TablePagination'
import type { TablePaginationActionType } from '@gild-ui/shared/props/TablePaginationActions'
import type {
  TablePaginationActionsEmits,
  TablePaginationActionsProps,
  TablePaginationActionsSlots,
} from './TablePaginationActions.types'

const ActionsRoot = styled('div', {
  name: 'TablePaginationActions',
  label: 'TablePaginationActions',
})(tablePaginationActionsStyles)

/**
 * The first / previous / next / last button cluster inside `TablePagination`: `PaginationItem`s of
 * the nav types, off at the ends of `count` / `page` / `rowsPerPage`. A press emits `pageChange` and
 * `update:page` with the target zero-based page.
 */
export const TablePaginationActions = defineComponent<
  TablePaginationActionsProps,
  TablePaginationActionsEmits,
  string,
  SlotsType<TablePaginationActionsSlots>
>(
  (props, { attrs, emit }) => {
    const theme = useTheme()
    const choose = (page: number) => {
      emit('update:page', page)
      emit('pageChange', page)
    }
    return () => {
      const { count, page, rowsPerPage, getItemAriaLabel } = props
      const size = props.size ?? themeDefault(theme.value, 'compactSize', 'sm')
      const { lastPage, isBackwardDisabled, isNextDisabled, isLastDisabled } =
        tablePaginationActionsState({ count, page, rowsPerPage, disabled: props.disabled })
      const item = (type: TablePaginationActionType, disabled: boolean, target: number) =>
        h(PaginationItem, {
          type,
          size,
          disabled,
          onClick: () => choose(target),
          'aria-label': getItemAriaLabel(type),
        })
      return h(ActionsRoot, rootProps({ style: props.style }, attrs), () => [
        props.shouldShowFirstButton && item('first', isBackwardDisabled, 0),
        item('previous', isBackwardDisabled, page - 1),
        item('next', isNextDisabled, page + 1),
        props.shouldShowLastButton && item('last', isLastDisabled, lastPage),
      ])
    }
  },
  {
    name: 'TablePaginationActions',
    inheritAttrs: false,
    props: {
      count: null,
      page: null,
      rowsPerPage: null,
      getItemAriaLabel: null,
      ...declare('size', 'style'),
      disabled: flag,
      shouldShowFirstButton: flag,
      shouldShowLastButton: flag,
    },
    emits: {
      pageChange: () => true,
      'update:page': () => true,
    },
    slots: {},
  }
)
