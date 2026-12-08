import type { HTMLAttributes } from 'vue'
import type { TablePaginationActionsOwnProps } from '@gild-ui/shared/props/TablePaginationActions'
import type { StyleOverride } from '../overrides'

export type {
  TablePaginationActionType,
  TablePaginationActionsOwnerState,
  TablePaginationActionsSlot,
  TablePaginationActionsThemeConfig,
} from '@gild-ui/shared/props/TablePaginationActions'

/**
 * The props of `TablePaginationActions`: its own props, and the attributes and listeners of the `div`
 * in Vue's form. The web's `onPageChange` is the `pageChange` emit (`v-model:page` too).
 */
export type TablePaginationActionsProps = TablePaginationActionsOwnProps &
  Omit<HTMLAttributes, keyof TablePaginationActionsOwnProps | 'style'> & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
  }

/**
 * What a `TablePaginationActions` emits on a press: `pageChange` with the target zero-based page, as
 * the `onPageChange` of React, and `update:page` for `v-model:page`.
 */
export type TablePaginationActionsEmits = {
  pageChange: (page: number) => true
  'update:page': (page: number) => true
}

/** The slots of the `TablePaginationActions` component: none, its buttons are its own. */
export type TablePaginationActionsSlots = Record<never, never>
