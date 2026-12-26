'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FunctionComponent,
  type Ref,
  type RefObject,
} from 'react'
import type { ScrollAreaSlot, ScrollAxis } from '@gild-ui/shared/props/ScrollArea'
import {
  scrollAreaShouldForwardProp,
  scrollAreaSystemProps,
  scrollAreaThumbShouldForwardProp,
  scrollAreaTrackShouldForwardProp,
} from '@gild-ui/shared/styles/ScrollArea'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { getThumb } from '@gild-ui/shared/dom/scrollThumb'
import {
  BaseScrollView,
  BaseView,
  useLivePercent,
  useScrollbarDrag,
  type LayoutEvent,
  type ScrollEvent,
  type ScrollSize,
} from '../base'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides, type SlotProps } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  scrollAreaRootStyles,
  scrollAreaThumbStyles,
  scrollAreaTrackStyles,
  scrollAreaViewportStyles,
  type ScrollAreaThumbStyleProps,
  type ScrollAreaTrackStyleProps,
} from './ScrollArea.styles'
import type { ScrollAreaProps } from '@gild-ui/react-core/ScrollArea/ScrollArea.types'

const ScrollAreaRoot = styled(BaseView, {
  name: 'ScrollArea',
  label: 'ScrollArea',
  shouldForwardProp: scrollAreaShouldForwardProp,
  systemProps: systemParsers(scrollAreaSystemProps),
})(scrollAreaRootStyles)

// The box that scrolls, with the platform's scrollbar off: the area draws its own over it.
const ViewportRoot = styled(BaseScrollView, {
  name: 'ScrollArea',
  slot: 'viewport',
  label: 'ScrollAreaViewport',
})(scrollAreaViewportStyles)
// Its element, a `div` on the web and the platform's scroll view on a phone, is `viewportRef`'s.
const ScrollAreaViewport = ViewportRoot as FunctionComponent<
  ComponentProps<typeof ViewportRoot> & { ref?: Ref<unknown> }
>

const ScrollAreaTrack = styled(BaseView, {
  name: 'ScrollArea',
  slot: 'track',
  label: 'ScrollAreaTrack',
  shouldForwardProp: scrollAreaTrackShouldForwardProp,
})<ScrollAreaTrackStyleProps>(scrollAreaTrackStyles)

const ScrollAreaThumb = styled(BaseView, {
  name: 'ScrollArea',
  slot: 'thumb',
  label: 'ScrollAreaThumb',
  shouldForwardProp: scrollAreaThumbShouldForwardProp,
})<ScrollAreaThumbStyleProps>(scrollAreaThumbStyles)

/** How long the thumbs stay shown after the area last scrolled, in milliseconds. */
const SHOWN_AFTER_SCROLL = 1000

/** What the scroll view last told of itself: how far it is scrolled, and the sizes of its content and view. */
interface Metrics {
  offset: { x: number; y: number }
  content: ScrollSize
  view: ScrollSize
}
const NO_SIZE: ScrollSize = { width: 0, height: 0 }
const START: Metrics = { offset: { x: 0, y: 0 }, content: NO_SIZE, view: NO_SIZE }

/** A place on a track, to half a percent: a thumb's place takes a few hundred looks at most. */
const toHalf = (percent: number) => Math.round(percent * 2) / 2

/** Gives `node` to a ref of any kind. */
const assign = <T,>(ref: Ref<T> | undefined, node: T | null) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

// One axis's track and thumb, drawn only while that axis overflows.
function ScrollBar({
  viewport,
  axis,
  metrics,
  isScrolling,
  slotProps,
}: Readonly<{
  viewport: RefObject<unknown>
  axis: ScrollAxis
  metrics: Metrics
  isScrolling: boolean
  slotProps?: SlotProps<ScrollAreaSlot>
}>) {
  const isDown = axis === 'y'
  const thumb = getThumb({
    offset: isDown ? metrics.offset.y : metrics.offset.x,
    content: isDown ? metrics.content.height : metrics.content.width,
    view: isDown ? metrics.view.height : metrics.view.width,
  })
  const { isDragging, onPointerDown } = useScrollbarDrag(viewport, axis, thumb)
  // Its place is a CSS variable on the web: the thumb's class stays the same as the area scrolls.
  const start = useLivePercent(toHalf(thumb?.start ?? 0))
  const size = useLivePercent(toHalf(thumb?.size ?? 0))
  if (thumb === null) return null
  return (
    <ScrollAreaTrack
      aria-hidden
      data-scroll-track={axis}
      axis={axis}
      isDragging={isDragging}
      onPointerDown={onPointerDown}
      {...mergeOverrides(slotProps?.track)}
    >
      <ScrollAreaThumb
        data-scroll-thumb
        axis={axis}
        isShown={isDragging || isScrolling}
        start={start}
        size={size}
        {...mergeOverrides(slotProps?.thumb)}
      />
    </ScrollAreaTrack>
  )
}

/**
 * A scrolling area whose scrollbars are drawn over its content rather than beside it, and show while
 * it scrolls, while the pointer is over it or the keyboard's focus inside it (the web), or while a thumb
 * is dragged. Scrolling stays the platform's. On a phone the bars only show where it is; on the web a
 * thumb drags and a track pages. Its props are `@gild-ui/react`'s.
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
  // `data-*` and `aria-*` go to the viewport, the box the user works; the space and size props,
  // `style` and `className` to the root, the frame it and its bars sit in.
  const [attributes, layoutProps] = splitAttributes(rest)
  const defaults = useDefaultProps('ScrollArea')
  const axes = axesProp ?? defaults.axes ?? 'y'
  const [metrics, setMetrics] = useState(START)
  const [isScrolling, setIsScrolling] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const viewport = useRef<unknown>(null)
  const ref = useCallback(
    (node: unknown) => {
      viewport.current = node
      assign(viewportRef as Ref<unknown>, node)
    },
    [viewportRef]
  )

  const handleScroll = ({ nativeEvent }: ScrollEvent) => {
    setMetrics({
      offset: nativeEvent.contentOffset,
      content: nativeEvent.contentSize,
      view: nativeEvent.layoutMeasurement,
    })
    setIsScrolling(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setIsScrolling(false), SHOWN_AFTER_SCROLL)
  }
  const handleContentSize = (width: number, height: number) =>
    setMetrics((current) => ({ ...current, content: { width, height } }))
  const handleLayout = ({ nativeEvent }: LayoutEvent) => {
    const { width, height } = nativeEvent.layout
    setMetrics((current) => ({ ...current, view: { width, height } }))
  }

  const bars = { viewport, metrics, isScrolling, slotProps }
  return (
    <ScrollAreaRoot {...mergeOverrides(slotProps?.root, { style, className })} {...layoutProps}>
      <ScrollAreaViewport
        {...mergeOverrides(slotProps?.viewport)}
        {...attributes}
        ref={ref}
        axes={axes}
        hidesScrollbar
        data-scroll-viewport
        tabIndex={tabIndex}
        role={ariaLabel || ariaLabelledby ? 'region' : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        onScroll={handleScroll}
        onContentSizeChange={handleContentSize}
        onLayout={handleLayout}
      >
        {children}
      </ScrollAreaViewport>
      {axes !== 'x' && <ScrollBar axis="y" {...bars} />}
      {axes !== 'y' && <ScrollBar axis="x" {...bars} />}
    </ScrollAreaRoot>
  )
}
