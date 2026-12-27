'use client'

import { useRef, type RefObject } from 'react'
import { styled, type LiveValue } from '@gild-ui/react-core/style/styled'
import { useLiveValue } from '../style/hooks/useLiveValue'
import { mergeOverrides, type SlotProps } from '@gild-ui/react-core/style/overrides'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useMergedRefs } from '@gild-ui/hooks/useMergedRefs'
import { useScrollThumb } from './hooks/useScrollThumb'
import type { ScrollAreaSlot, ScrollAxes, ScrollAxis } from '@gild-ui/shared/props/ScrollArea'
import type { ScrollAreaProps } from '@gild-ui/react-core/ScrollArea/ScrollArea.types'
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
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'

export type { ScrollAreaProps } from '@gild-ui/react-core/ScrollArea/ScrollArea.types'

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
})<{ axes: ScrollAxes }>(scrollAreaViewportStyles)

// A track along the end edge, or along the bottom: faint until it is hovered or dragged.
const ScrollAreaTrack = styled('div', {
  name: 'ScrollArea',
  slot: 'track',
  label: 'ScrollAreaTrack',
  shouldForwardProp: scrollAreaTrackShouldForwardProp,
})<{ isDragging: boolean; axis: ScrollAxis }>(scrollAreaTrackStyles)

// The thumb: hidden until the pointer is over the area or it has the keyboard focus.
const ScrollAreaThumb = styled('div', {
  name: 'ScrollArea',
  slot: 'thumb',
  label: 'ScrollAreaThumb',
  shouldForwardProp: scrollAreaThumbShouldForwardProp,
})<{ isShown: boolean; axis: ScrollAxis; start: LiveValue; size: LiveValue }>(scrollAreaThumbStyles)

// One axis's track and thumb, drawn only while that axis overflows.
function ScrollBar({
  box,
  axis,
  slotProps,
}: Readonly<{
  box: RefObject<HTMLDivElement | null>
  axis: ScrollAxis
  slotProps?: SlotProps<ScrollAreaSlot>
}>) {
  const { thumb, onTrackPointerDown, isDragging } = useScrollThumb(box, axis)
  // The thumb's place follows the scroll: live values, so a scroll writes no rule.
  const start = useLiveValue(thumb?.start ?? 0, '%')
  const size = useLiveValue(thumb?.size ?? 0, '%')
  if (thumb === null) return null
  return (
    <ScrollAreaTrack
      aria-hidden
      data-scroll-track={axis}
      axis={axis}
      isDragging={isDragging}
      onPointerDown={onTrackPointerDown}
      {...slotProps?.track}
    >
      <ScrollAreaThumb
        data-scroll-thumb
        axis={axis}
        isShown={isDragging}
        start={start}
        size={size}
        {...slotProps?.thumb}
      />
    </ScrollAreaTrack>
  )
}

/**
 * @description A scrolling area whose scrollbars are drawn over its content rather than beside
 * it - so a rounded panel keeps its corner clean - and show only while the pointer is over it or
 * focus is inside. Scrolling itself stays native: the wheel, the keyboard and touch work as they
 * do anywhere. Each axis that overflows gets a track, down the end edge (the right, the left
 * right to left) or along the bottom,
 * whose thumb drags and whose track pages. It grows to its content and no further than its
 * container, or `maxHeight`, allows. Colors come from `theme.background.scrollbar` and
 * `scrollbarTrack`, its size from `theme.space`.
 */
export function ScrollArea({
  children,
  axes: axesProp,
  viewportRef,
  tabIndex,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  className,
  style,
  slotProps,
  ...rest
}: Readonly<ScrollAreaProps>) {
  // `data-*` and `aria-*` go to the viewport, the scrolling box the user works; the space and
  // layout props, `style` and `className` to the root, the frame it and its bars sit in.
  const [attributes, layoutProps] = splitAttributes(rest)
  const dp = useDefaultProps('ScrollArea')
  const axes = axesProp ?? dp.axes ?? 'y'
  const box = useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRefs(box, viewportRef)
  return (
    <ScrollAreaRoot {...mergeOverrides(slotProps?.root, { style, className })} {...layoutProps}>
      <ScrollAreaViewport
        {...slotProps?.viewport}
        {...attributes}
        ref={mergedRef}
        axes={axes}
        data-scroll-viewport
        tabIndex={tabIndex}
        role={ariaLabel || ariaLabelledby ? 'region' : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
      >
        {children}
      </ScrollAreaViewport>
      {axes !== 'x' && <ScrollBar box={box} axis="y" slotProps={slotProps} />}
      {axes !== 'y' && <ScrollBar box={box} axis="x" slotProps={slotProps} />}
    </ScrollAreaRoot>
  )
}
