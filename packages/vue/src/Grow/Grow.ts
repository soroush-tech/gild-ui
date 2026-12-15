import { defineComponent, type SlotsType } from 'vue'
import { growStyles } from '@gild-ui/shared/styles/Grow'
import { transitionEmits, transitionProps, useTransitionChild } from '../useTransitionChild'
import type { GrowEmits, GrowProps, GrowSlots } from './Grow.types'

/**
 * @description Grows one child in from a little smaller, fading as it does, and shrinks it out, as the
 * web's. The child is the default slot; out, it is hidden. A user who asked for less motion sees it
 * change at once.
 */
export const Grow = defineComponent<GrowProps, GrowEmits, string, SlotsType<GrowSlots>>(
  (props, { emit, slots }) => useTransitionChild(props, emit, slots, growStyles),
  {
    name: 'Grow',
    inheritAttrs: false,
    props: transitionProps,
    emits: transitionEmits,
    slots: {},
  }
)
