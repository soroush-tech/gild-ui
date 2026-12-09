import { defineComponent, h, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import { ViewRoot } from '../View/ViewRoot'
import { tableContainerStyles } from '@gild-ui/shared/styles/Table'
import type { TableContainerProps, TableContainerSlots } from './TableContainer.types'

// A View: it styles the View's root, which flattens into one element, so the theme's View overrides
// apply as on the web.
const TableContainerRoot = styled(ViewRoot, {
  name: 'TableContainer',
  label: 'TableContainer',
})(tableContainerStyles)

/**
 * Scroll wrapper for `Table` - wide tables scroll horizontally inside it instead of breaking the page
 * layout. Give it a bounded height to make `Table`'s `hasStickyHeader` stick.
 */
export const TableContainer = defineComponent<
  TableContainerProps,
  Record<never, never>,
  string,
  SlotsType<TableContainerSlots>
>(
  (props, { attrs, slots }) =>
    () =>
      h(TableContainerRoot, rootProps(props, attrs), slots),
  {
    name: 'TableContainer',
    inheritAttrs: false,
    props: declare('as', 'style'),
    slots: {},
  }
)
