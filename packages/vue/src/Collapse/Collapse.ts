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
  collapseWrapperStyles,
  isCollapsedToNothing,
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
 * @description Opens and closes its content by its height - or, horizontal, its width - as the web's:
 * a grid track that moves from nothing to the size of its content, so content that grows keeps showing
 * and what follows moves with it. Closed, it keeps `collapsedSize`, and its content is `inert` when
 * that is nothing. A user who asked for less motion sees it change at once. The content is the default
 * slot.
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
        collapsed: typeof collapsedSize === 'number' ? `${collapsedSize}px` : collapsedSize,
      }
    }

    // A styled component renders its element alone: its ref is the element.
    const root = ref<HTMLElement | null>(null)
    // One event of the six, each emitted with the node: Vue types `emit` as one overload for each.
    const emitEvent = emit as (name: TransitionEvent, node: HTMLElement) => void
    const { status, duration } = useTransition(
      resolved,
      () => root.value,
      (event, node) => {
        // The closed track is drawn before it opens, so the browser has a size to move from.
        if (event === 'enter') {
          node.getBoundingClientRect()
        }
        emitEvent(event, node)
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
            {
              orientation,
              collapsedSize: collapsed,
              ...mergeOverrides(slotProps?.wrapper),
              // After the app's props: closed at nothing, the content is out of the focus order and
              // the accessibility tree.
              inert: (status.value === 'exited' && isCollapsedToNothing(collapsed)) || undefined,
            },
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
