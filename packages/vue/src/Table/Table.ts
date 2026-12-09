import { computed, defineComponent, h, provide, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { tableShouldForwardProp, tableStyles, tableSystemProps } from '@gild-ui/shared/styles/Table'
import { TableContext } from './TableContext'
import type { TableProps, TableSlots } from './Table.types'

const TableBase = styled('table', {
  name: 'Table',
  label: 'Table',
  shouldForwardProp: tableShouldForwardProp,
  systemProps: tableSystemProps,
})(...tableStyles)

/**
 * A data table: the `table` element, framed, and the cell config it gives its cells through
 * `TableContext` - density, padding, a sticky header, the sort icons, the ellipsis and the rows' color.
 */
export const Table = defineComponent<
  TableProps,
  Record<never, never>,
  string,
  SlotsType<TableSlots>
>(
  (props, { attrs, slots }) => {
    provide(
      TableContext,
      // undefined size resolves to themeDefault(theme, 'size', 'md') where the size is consumed.
      computed(() => ({
        size: props.size,
        cellPadding: props.cellPadding ?? 'normal',
        hasStickyHeader: props.hasStickyHeader ?? false,
        shouldHideSortIcon: props.shouldHideSortIcon ?? true,
        hasEllipsis: props.hasEllipsis ?? false,
        color: props.color,
      }))
    )
    return () =>
      h(
        TableBase,
        // `tableAlign`, not `align`: the `align` attribute of the `table` is not ours.
        { as: props.as, tableAlign: props.align, ...rootProps({ style: props.style }, attrs) },
        slots
      )
  },
  {
    name: 'Table',
    inheritAttrs: false,
    props: {
      ...declare('size', 'cellPadding', 'color', 'align', 'as', 'style'),
      hasStickyHeader: flag,
      shouldHideSortIcon: flag,
      hasEllipsis: flag,
    },
    slots: {},
  }
)
