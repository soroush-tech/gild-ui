import { defineComponent, h, type SlotsType } from 'vue'
import { declare, rootProps } from '../props'
import { FlexRoot } from './FlexRoot'
import type { FlexProps, FlexSlots } from './Flex.types'

export const Flex = defineComponent<FlexProps, Record<never, never>, string, SlotsType<FlexSlots>>(
  (props, { attrs, slots }) =>
    () =>
      h(FlexRoot, rootProps(props, attrs), slots),
  {
    name: 'Flex',
    inheritAttrs: false,
    props: declare('style'),
    slots: {},
  }
)
