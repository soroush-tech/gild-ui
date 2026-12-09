import { defineComponent, h, provide, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import {
  tableSectionShouldForwardProp,
  tableSectionSystemProps,
} from '@gild-ui/shared/styles/Table'
import { TableSectionContext } from './TableContext'
import type { TableBodyProps, TableBodySlots } from './TableBody.types'

const TableBodyBase = styled('tbody', {
  name: 'TableBody',
  label: 'TableBody',
  shouldForwardProp: tableSectionShouldForwardProp,
  systemProps: tableSectionSystemProps,
})()

/** The `tbody` of a `Table`: its cells are `body` cells (`TableSectionContext`). */
export const TableBody = defineComponent<
  TableBodyProps,
  Record<never, never>,
  string,
  SlotsType<TableBodySlots>
>(
  (props, { attrs, slots }) => {
    provide(TableSectionContext, 'body')
    return () => h(TableBodyBase, rootProps(props, attrs), slots)
  },
  {
    name: 'TableBody',
    inheritAttrs: false,
    props: declare('as', 'style'),
    slots: {},
  }
)
