import { defineComponent, h, provide, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import {
  tableSectionShouldForwardProp,
  tableSectionSystemProps,
} from '@gild-ui/shared/styles/Table'
import { TableSectionContext } from './TableContext'
import type { TableFooterProps, TableFooterSlots } from './TableFooter.types'

const TableFooterBase = styled('tfoot', {
  name: 'TableFooter',
  label: 'TableFooter',
  shouldForwardProp: tableSectionShouldForwardProp,
  systemProps: tableSectionSystemProps,
})()

/** The `tfoot` of a `Table`: its cells are `footer` cells (`TableSectionContext`). */
export const TableFooter = defineComponent<
  TableFooterProps,
  Record<never, never>,
  string,
  SlotsType<TableFooterSlots>
>(
  (props, { attrs, slots }) => {
    provide(TableSectionContext, 'footer')
    return () => h(TableFooterBase, rootProps(props, attrs), slots)
  },
  {
    name: 'TableFooter',
    inheritAttrs: false,
    props: declare('as', 'style'),
    slots: {},
  }
)
