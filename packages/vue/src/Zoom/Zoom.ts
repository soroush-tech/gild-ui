import { defineComponent, type SlotsType } from 'vue'
import { zoomStyles } from '@gild-ui/shared/styles/Zoom'
import { transitionEmits, transitionProps, useTransitionChild } from '../useTransitionChild'
import type { ZoomEmits, ZoomProps, ZoomSlots } from './Zoom.types'

/**
 * @description Zooms one child in from nothing and out to nothing, as the web's. The child is the default
 * slot; out, it is hidden. A user who asked for less motion sees it change at once.
 */
export const Zoom = defineComponent<ZoomProps, ZoomEmits, string, SlotsType<ZoomSlots>>(
  (props, { emit, slots }) => useTransitionChild(props, emit, slots, zoomStyles),
  {
    name: 'Zoom',
    inheritAttrs: false,
    props: transitionProps,
    emits: transitionEmits,
    slots: {},
  }
)
