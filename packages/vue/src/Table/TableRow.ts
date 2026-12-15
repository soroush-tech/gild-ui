import { defineComponent, h, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import {
  tableRowShouldForwardProp,
  tableRowStyles,
  tableRowSystemProps,
} from '@gild-ui/shared/styles/TableRow'
import { injectTable } from './injectTable'
import type { TableRowProps, TableRowSlots } from './TableRow.types'

// Hover/selected fill the row from the palette (like Button): the light shade on hover, the dark shade
// when selected, both paired with the palette's contrastText.
const TableRowBase = styled('tr', {
  name: 'TableRow',
  label: 'TableRow',
  shouldForwardProp: tableRowShouldForwardProp,
  systemProps: tableRowSystemProps,
})(...tableRowStyles)

/** A row of a `Table`: it shades under the pointer (`isHoverable`) and fills when `isSelected`. */
export const TableRow = defineComponent<
  TableRowProps,
  Record<never, never>,
  string,
  SlotsType<TableRowSlots>
>(
  (props, { attrs, slots }) => {
    const tableOf = injectTable()
    // Resolution: explicit prop → enclosing Table's broadcast → 'primary' (in the style functions).
    return () =>
      h(TableRowBase, { ...rootProps(props, attrs), color: props.color ?? tableOf().color }, slots)
  },
  {
    name: 'TableRow',
    inheritAttrs: false,
    props: {
      ...declare('color', 'as', 'style'),
      isHoverable: flag,
      isSelected: flag,
    },
    slots: {},
  }
)
