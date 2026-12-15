import { defineComponent, h, type SlotsType } from 'vue'
import { ViewRoot } from './ViewRoot'
import { declare, rootProps } from '../props'
import type { ViewProps, ViewSlots } from './View.types'

export const View = defineComponent<ViewProps, Record<never, never>, string, SlotsType<ViewSlots>>(
  (props, { attrs, slots }) =>
    () =>
      h(ViewRoot, rootProps(props, attrs), slots),
  {
    name: 'View',
    inheritAttrs: false,
    props: declare('style'),
    slots: {},
  }
)
