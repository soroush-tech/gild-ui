import { defineComponent, h, ref, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { transitionEmits, useTransition, type TransitionEvent } from '../useTransition'
import {
  collapseInnerStyles,
  collapsePartShouldForwardProp,
  collapseRootStyles,
  collapseShouldForwardProp,
  collapseSizeOf,
  collapseWrapperStyles,
} from '@gild-ui/shared/styles/Collapse'
import type { CollapseEmits, CollapseProps, CollapseSlots } from './Collapse.types'

const CollapseRoot = styled('div', {
  name: 'Collapse',
  label: 'Collapse',
  shouldForwardProp: collapseShouldForwardProp,
})(collapseRootStyles)

const CollapseWrapper = styled('div', {
  name: 'Collapse',
  slot: 'wrapper',
  label: 'CollapseWrapper',
  shouldForwardProp: collapsePartShouldForwardProp,
})(collapseWrapperStyles)

const CollapseInner = styled('div', {
  name: 'Collapse',
  slot: 'inner',
  label: 'CollapseInner',
  shouldForwardProp: collapsePartShouldForwardProp,
})(collapseInnerStyles)

/**
 * @description Opens and closes its content by its height - or, horizontal, its width - as the web's.
 * The size it moves to is measured from the content, and left to the content once it is open, so
 * content that grows keeps showing. Closed, it keeps `collapsedSize` and is hidden when that is
 * nothing. A user who asked for less motion sees it change at once. The content is the default slot.
 */
export const Collapse = defineComponent<
  CollapseProps,
  CollapseEmits,
  string,
  SlotsType<CollapseSlots>
>(
  (props, { attrs, emit, slots }) => {
    const theme = useTheme()
    const defaults = useDefaultProps('Collapse')
    const resolved = () => {
      const dp = defaults.value
      const orientation = props.orientation ?? dp.orientation ?? 'vertical'
      const collapsedSize = props.collapsedSize ?? dp.collapsedSize ?? 0
      return {
        isShown: props.isShown ?? false,
        shouldAppear: props.shouldAppear ?? dp.shouldAppear ?? true,
        shouldMountOnEnter: props.shouldMountOnEnter ?? false,
        shouldUnmountOnExit: props.shouldUnmountOnExit ?? false,
        timeout: props.timeout ?? dp.timeout ?? theme.value.transitions.duration.standard,
        easing: props.easing ?? dp.easing ?? 'standard',
        orientation,
        size: collapseSizeOf(orientation),
        collapsed: typeof collapsedSize === 'number' ? `${collapsedSize}px` : collapsedSize,
      }
    }

    // A styled component renders its element alone: its ref is the element.
    const root = ref<HTMLElement | null>(null)
    const wrapper = ref<HTMLElement | null>(null)
    // The content's size now - what the root moves to or from.
    const measure = () => {
      const element = wrapper.value!
      return `${resolved().orientation === 'horizontal' ? element.clientWidth : element.clientHeight}px`
    }
    // What the root's size is set to at each moment, before the event is emitted.
    const own: Record<TransitionEvent, (node: HTMLElement) => void> = {
      // The closed size is drawn before it opens, so the browser has a size to move from.
      enter: (node) => node.getBoundingClientRect(),
      entering: (node) => {
        node.style[resolved().size] = measure()
      },
      entered: (node) => {
        node.style[resolved().size] = ''
      },
      exit: (node) => {
        node.style[resolved().size] = measure()
        node.getBoundingClientRect()
      },
      exiting: (node) => {
        node.style[resolved().size] = resolved().collapsed
      },
      exited: (node) => {
        node.style[resolved().size] = ''
      },
    }
    const { status, duration } = useTransition(
      resolved,
      () => root.value,
      (event, node) => {
        own[event](node)
        // One event of the six, each emitted with the node: Vue types `emit` as one overload for each.
        ;(emit as (name: TransitionEvent, node: HTMLElement) => void)(event, node)
      }
    )

    return () => {
      if (status.value === 'unmounted') return null
      const { slotProps, style } = props
      // Its `data-*`, `aria-*` and class, for the root.
      const attributes: Readonly<Record<string, unknown>> = attrs
      const { orientation, easing, collapsed } = resolved()
      return h(
        CollapseRoot,
        {
          ...attributes,
          ref: root,
          status: status.value,
          duration: duration.value,
          easing: theme.value.transitions.easing[easing],
          orientation,
          collapsedSize: collapsed,
          ...mergeOverrides(slotProps?.root, { style, class: attributes.class }),
        },
        () =>
          h(
            CollapseWrapper,
            { ref: wrapper, orientation, ...mergeOverrides(slotProps?.wrapper) },
            () =>
              h(CollapseInner, { orientation, ...mergeOverrides(slotProps?.inner) }, () =>
                slots.default?.()
              )
          )
      )
    }
  },
  {
    name: 'Collapse',
    inheritAttrs: false,
    props: {
      ...declare('timeout', 'easing', 'collapsedSize', 'orientation', 'slotProps', 'style'),
      isShown: flag,
      shouldAppear: flag,
      shouldMountOnEnter: flag,
      shouldUnmountOnExit: flag,
    },
    emits: transitionEmits,
    slots: {},
  }
)
