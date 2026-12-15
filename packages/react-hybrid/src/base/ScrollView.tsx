import {
  createElement,
  useCallback,
  useLayoutEffect,
  useRef,
  type ComponentType,
  type ElementType,
  type Ref,
  type UIEvent,
} from 'react'
import { withLayout } from './layout'
import type { Base, BaseScrollViewProps, ScrollEvent } from './types'

// The box, unstyled: its overflow is a style of the web's `platformOptions`, which `styled` writes first.
// A `div`, or the tag `as` names (a list that scrolls is its `ul`).
const Box = withLayout(
  ({
    as = 'div',
    axes: _axes,
    hidesScrollbar: _hidesScrollbar,
    ...props
  }: Record<string, unknown> & { as?: ElementType }) => createElement(as, props)
) as ComponentType<Record<string, unknown>>

/** What the box reports of its scroll, as a phone's scroll view does: `x` from the start edge. */
const scrollEventOf = (box: HTMLElement): ScrollEvent => ({
  nativeEvent: {
    contentOffset: { x: Math.abs(box.scrollLeft), y: box.scrollTop },
    contentSize: { width: box.scrollWidth, height: box.scrollHeight },
    layoutMeasurement: { width: box.clientWidth, height: box.clientHeight },
  },
})

/** Gives `node` to a ref of any kind. */
const assign = <T,>(ref: Ref<T> | undefined, node: T | null) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

/**
 * A box that scrolls what overflows it, on the web (a `div`, or the tag `as` names): down (`axes="y"`,
 * the default), sideways (`"x"`, or `horizontal`) or both. `onScroll` and `onContentSizeChange` are
 * called as a phone's scroll view calls them: the size of what scrolls once it is laid out, and again
 * when it changes (a render, or a resize of the box).
 */
function WebScrollView({
  horizontal,
  axes = horizontal ? 'x' : 'y',
  onScroll,
  onContentSizeChange,
  ref,
  ...props
}: BaseScrollViewProps & { ref?: Ref<HTMLElement> }) {
  const node = useRef<HTMLElement | null>(null)
  const size = useRef({ width: -1, height: -1 })
  const latest = useRef(onContentSizeChange)
  const report = useCallback(() => {
    const { scrollWidth: width, scrollHeight: height } = node.current as HTMLElement
    if (width === size.current.width && height === size.current.height) return
    size.current = { width, height }
    latest.current?.(width, height)
  }, [])
  // The content can change on any render; its size is read again after each one.
  useLayoutEffect(() => {
    latest.current = onContentSizeChange
    report()
  })
  useLayoutEffect(() => {
    const observer = new ResizeObserver(report)
    observer.observe(node.current as HTMLElement)
    return () => observer.disconnect()
  }, [report])
  const merged = useCallback(
    (element: HTMLElement | null) => {
      node.current = element
      assign(ref, element)
    },
    [ref]
  )
  return (
    <Box
      {...props}
      ref={merged}
      axes={axes}
      onScroll={(event: UIEvent<HTMLElement>) => {
        report()
        onScroll?.(scrollEventOf(event.currentTarget))
      }}
    />
  )
}

/** A box that scrolls what overflows it: down, sideways or both. */
export const BaseScrollView = WebScrollView as Base<BaseScrollViewProps>
