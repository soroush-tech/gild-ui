import {
  defineComponent,
  h,
  isRef,
  ref,
  watchEffect,
  type PropType,
  type Ref,
  type SlotsType,
} from 'vue'
import { useStyleValue } from '@umber-style/vue'
import { styled } from '../styled'
import { declare } from '../props'
import { mergeOverrides, type SlotProps } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { useScrollThumb } from './useScrollThumb'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  scrollAreaRootStyles,
  scrollAreaShouldForwardProp,
  scrollAreaSystemProps,
  scrollAreaThumbShouldForwardProp,
  scrollAreaThumbStyles,
  scrollAreaTrackShouldForwardProp,
  scrollAreaTrackStyles,
  scrollAreaViewportShouldForwardProp,
  scrollAreaViewportStyles,
} from '@gild-ui/shared/styles/ScrollArea'
import type { ScrollAreaSlot, ScrollAxis } from '@gild-ui/shared/props/ScrollArea'
import type { ScrollAreaProps, ScrollAreaSlots } from './ScrollArea.types'

// The thumbs show while the pointer is anywhere over the area, or focus is inside it.
const ScrollAreaRoot = styled('div', {
  name: 'ScrollArea',
  label: 'ScrollArea',
  shouldForwardProp: scrollAreaShouldForwardProp,
  systemProps: scrollAreaSystemProps,
})(scrollAreaRootStyles)

// The box that scrolls, with the native scrollbar off: the overlay draws one instead.
const ScrollAreaViewport = styled('div', {
  name: 'ScrollArea',
  slot: 'viewport',
  label: 'ScrollAreaViewport',
  shouldForwardProp: scrollAreaViewportShouldForwardProp,
})(scrollAreaViewportStyles)

// A track along the end edge, or along the bottom: faint until it is hovered or dragged.
const ScrollAreaTrack = styled('div', {
  name: 'ScrollArea',
  slot: 'track',
  label: 'ScrollAreaTrack',
  shouldForwardProp: scrollAreaTrackShouldForwardProp,
})(scrollAreaTrackStyles)

// The thumb: hidden until the pointer is over the area or it has the keyboard focus.
const ScrollAreaThumb = styled('div', {
  name: 'ScrollArea',
  slot: 'thumb',
  label: 'ScrollAreaThumb',
  shouldForwardProp: scrollAreaThumbShouldForwardProp,
})(scrollAreaThumbStyles)

// One axis's track and thumb, drawn only while that axis overflows.
const ScrollBar = defineComponent(
  (props: {
    box: Ref<HTMLElement | null>
    axis: ScrollAxis
    slotProps?: SlotProps<ScrollAreaSlot>
  }) => {
    const { thumb, onTrackPointerDown, isDragging } = useScrollThumb(props.box, props.axis)
    // The thumb's place follows the scroll: live values, so a scroll writes no rule.
    const start = useStyleValue(0, '%')
    const size = useStyleValue(0, '%')
    watchEffect(() => {
      start.value = thumb.value?.start ?? 0
      size.value = thumb.value?.size ?? 0
    })
    return () => {
      const { axis, slotProps } = props
      if (thumb.value === null) return null
      return h(
        ScrollAreaTrack,
        {
          'aria-hidden': true,
          'data-scroll-track': axis,
          axis,
          isDragging: isDragging.value,
          onPointerdown: onTrackPointerDown,
          ...mergeOverrides(slotProps?.track),
        },
        () =>
          h(ScrollAreaThumb, {
            'data-scroll-thumb': true,
            axis,
            isShown: isDragging.value,
            start,
            size,
            ...mergeOverrides(slotProps?.thumb),
          })
      )
    }
  },
  {
    name: 'ScrollBar',
    props: {
      box: { type: Object as PropType<Ref<HTMLElement | null>>, required: true },
      axis: { type: String as PropType<ScrollAxis>, required: true },
      slotProps: Object as PropType<SlotProps<ScrollAreaSlot>>,
    },
  }
)

const isListener = (key: string) => /^on[A-Z]/.test(key)

const assign = (target: ScrollAreaProps['viewportRef'], element: HTMLElement | null) => {
  if (typeof target === 'function') target(element)
  else if (isRef(target)) target.value = element
}

/**
 * A scrolling area whose scrollbars are drawn over its content rather than beside it - so a rounded
 * panel keeps its corner clean - and show only while the pointer is over it or focus is inside.
 * Scrolling itself stays native. Each axis that overflows gets a track, down the end edge or along
 * the bottom, whose thumb drags and whose track pages.
 */
export const ScrollArea = defineComponent<
  ScrollAreaProps,
  Record<never, never>,
  string,
  SlotsType<ScrollAreaSlots>
>(
  (props, { attrs, slots }) => {
    const defaults = useDefaultProps('ScrollArea')
    const box = ref<HTMLElement | null>(null)
    const setBox = (element: unknown) => {
      box.value = element instanceof HTMLElement ? element : null
      assign(props.viewportRef, box.value)
    }
    return () => {
      const { slotProps, style } = props
      const axes = props.axes ?? defaults.value.axes ?? 'y'
      // `data-*`, `aria-*` and the listeners go to the viewport, the scrolling box the user works; the
      // space and layout props, `style` and `class` to the root, the frame it and its bars sit in.
      const { class: className, tabindex, ...others } = attrs
      const [attributes, rest] = splitAttributes(others)
      const listeners = Object.fromEntries(Object.entries(rest).filter(([key]) => isListener(key)))
      const layoutProps = Object.fromEntries(
        Object.entries(rest).filter(([key]) => !isListener(key))
      )
      const isNamed = Boolean(attributes['aria-label'] || attributes['aria-labelledby'])
      return h(
        ScrollAreaRoot,
        { ...mergeOverrides(slotProps?.root, { style, class: className }), ...layoutProps },
        () =>
          [
            h(
              ScrollAreaViewport,
              {
                ...mergeOverrides(slotProps?.viewport),
                ...attributes,
                ...listeners,
                ref: setBox,
                axes,
                'data-scroll-viewport': true,
                // The DOM property: the filter of the style props knows it by this name.
                tabIndex: props.tabIndex ?? tabindex,
                role: isNamed ? 'region' : undefined,
              },
              () => slots.default?.()
            ),
            axes !== 'x' && h(ScrollBar, { box, axis: 'y', slotProps }),
            axes !== 'y' && h(ScrollBar, { box, axis: 'x', slotProps }),
          ].filter(Boolean)
      )
    }
  },
  {
    name: 'ScrollArea',
    inheritAttrs: false,
    props: declare('axes', 'tabIndex', 'viewportRef', 'slotProps', 'style'),
    slots: {},
  }
)
