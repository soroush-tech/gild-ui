import { defineComponent, h, inject, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import {
  resolveTableCell,
  tableCellShouldForwardProp,
  tableCellStyles,
  tableCellSystemProps,
} from '@gild-ui/shared/styles/TableCell'
import { TableSectionContext } from './TableContext'
import { injectTable } from './injectTable'
import type { TableCellProps, TableCellSlots } from './TableCell.types'

const TableCellBase = styled('td', {
  name: 'TableCell',
  label: 'TableCell',
  shouldForwardProp: tableCellShouldForwardProp,
  systemProps: tableCellSystemProps,
})(...tableCellStyles)

/**
 * A cell: a `th` with `scope="col"` in a `TableHead`, a `td` elsewhere. It takes its density, padding
 * and ellipsis from its `Table` (its own props win), sticks with a sticky header, and says its column's
 * sort with `aria-sort`.
 */
export const TableCell = defineComponent<
  TableCellProps,
  Record<never, never>,
  string,
  SlotsType<TableCellSlots>
>(
  (props, { attrs, slots }) => {
    const section = inject(TableSectionContext, undefined)
    const tableOf = injectTable()
    return () => {
      const table = tableOf()
      // The attributes of the element, read as values: the engine takes `style` as a sheet entry.
      const { class: className, scope, ...attributes }: Readonly<Record<string, unknown>> = attrs
      const cell = resolveTableCell({
        variant: props.variant,
        section,
        scope: scope as string | undefined,
        sortDirection: props.sortDirection,
        hasStickyHeader: table.hasStickyHeader,
      })
      return h(
        TableCellBase,
        {
          as: props.as ?? (cell.isHead ? 'th' : 'td'),
          variant: cell.variant,
          // `cellAlign`, not `align`: the `align` attribute of a cell is not ours.
          cellAlign: props.align ?? 'inherit',
          size: props.size ?? table.size,
          cellPadding: props.cellPadding ?? table.cellPadding,
          hasEllipsis: props.hasEllipsis ?? table.hasEllipsis,
          isSticky: cell.isSticky,
          scope: cell.scope,
          'aria-sort': cell.ariaSort,
          ...attributes,
          ...mergeOverrides({ style: props.style, class: className }),
        },
        slots
      )
    }
  },
  {
    name: 'TableCell',
    inheritAttrs: false,
    props: {
      ...declare('variant', 'align', 'size', 'cellPadding', 'sortDirection', 'as', 'style'),
      hasEllipsis: flag,
    },
    slots: {},
  }
)
