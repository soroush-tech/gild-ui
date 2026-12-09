import { defineComponent, type SlotsType } from 'vue'
import { fadeStyles } from '@gild-ui/shared/styles/Fade'
import { transitionEmits, transitionProps, useTransitionChild } from '../useTransitionChild'
import type { FadeEmits, FadeProps, FadeSlots } from './Fade.types'

/**
 * @description Fades one child in and out by its opacity, as the web's. The child is the default slot; out, it
 * is hidden, so it takes no click or focus. A user who asked for less motion sees it change at once.
 */
export const Fade = defineComponent<FadeProps, FadeEmits, string, SlotsType<FadeSlots>>(
  (props, { emit, slots }) => useTransitionChild(props, emit, slots, fadeStyles),
  {
    name: 'Fade',
    inheritAttrs: false,
    props: transitionProps,
    emits: transitionEmits,
    slots: {},
  }
)
