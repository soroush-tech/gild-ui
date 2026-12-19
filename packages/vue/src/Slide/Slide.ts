import { defineComponent, type SlotsType } from 'vue'
import { useStyleValue } from '@umber-style/vue'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import { getSlideMove, slideStyles, type SlideAxis } from '@gild-ui/shared/styles/Slide'
import { declare } from '../props'
import { transitionEmits, transitionProps, useTransitionChild } from '../useTransitionChild'
import type { SlideEmits, SlideProps, SlideSlots } from './Slide.types'

/**
 * @description Slides one child in from an edge of the window and back out, as the web's. The child
 * is the default slot; out, it is hidden. Its way out is measured as it starts, so it leaves the
 * window from wherever it sits. A user who asked for less motion sees it change at once.
 */
export const Slide = defineComponent<SlideProps, SlideEmits, string, SlotsType<SlideSlots>>(
  (props, { emit, slots }) => {
    // The axis of the last move measured (none before the first), and its distance: one CSS variable,
    // so a child that takes its style as a class keeps one class wherever it leaves from.
    let axis: SlideAxis | '' = ''
    const distance = useStyleValue(0, 'px')
    // The node measured as it is in its place - not where a move left it; the move's transform, in
    // pixels.
    const measure = (node: HTMLElement) => {
      const { transform } = node.style
      node.style.transform = 'none'
      const view = node.ownerDocument.defaultView!
      const move = getSlideMove(
        node.getBoundingClientRect(),
        props.direction ?? 'down',
        isRtl(node),
        {
          width: view.innerWidth,
          height: view.innerHeight,
        }
      )
      node.style.transform = transform
      axis = move.axis
      distance.value = move.distance
      return `${move.axis}(${move.distance}px)`
    }
    return useTransitionChild(
      props,
      emit,
      slots,
      (context) => slideStyles({ ...context, offset: axis && `${axis}(${distance})` }),
      {
        // Out of the window with no move, so it has somewhere to come from.
        enter: (node) => {
          const offset = measure(node)
          const { transition } = node.style
          node.style.transition = 'none'
          node.style.transform = offset
          node.getBoundingClientRect()
          node.style.transition = transition
        },
        // A child that is a component of the library does not get the style as an attribute but as
        // a class, which an inline value written above outranks: the move starts and ends here, on
        // the node, and its way out is the class's again.
        entering: (node) => {
          node.style.transform = 'none'
        },
        exit: (node) => {
          measure(node)
          node.style.transform = ''
        },
      }
    )
  },
  {
    name: 'Slide',
    inheritAttrs: false,
    props: { ...transitionProps, ...declare('direction') },
    emits: transitionEmits,
    slots: {},
  }
)
