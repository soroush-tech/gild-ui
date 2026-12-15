import { defineComponent, h, provide, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import {
  tableSectionShouldForwardProp,
  tableSectionSystemProps,
} from '@gild-ui/shared/styles/Table'
import { TableSectionContext } from './TableContext'
import type { TableHeadProps, TableHeadSlots } from './TableHead.types'

const TableHeadBase = styled('thead', {
  name: 'TableHead',
  label: 'TableHead',
  shouldForwardProp: tableSectionShouldForwardProp,
  systemProps: tableSectionSystemProps,
})()

/** The `thead` of a `Table`: its cells are `head` cells (`TableSectionContext`). */
export const TableHead = defineComponent<
  TableHeadProps,
  Record<never, never>,
  string,
  SlotsType<TableHeadSlots>
>(
  (props, { attrs, slots }) => {
    provide(TableSectionContext, 'head')
    return () => h(TableHeadBase, rootProps(props, attrs), slots)
  },
  {
    name: 'TableHead',
    inheritAttrs: false,
    props: declare('as', 'style'),
    slots: {},
  }
)
