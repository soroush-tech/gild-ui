import { createElement, useCallback, useLayoutEffect, useRef, type Ref } from 'react'
import type { LayoutEvent, LayoutRectangle, WithLayout } from './types'

/** Gives `node` to a ref of any kind. */
const assign = <T,>(ref: Ref<T> | undefined, node: T | null) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

/**
 * The element's box, transforms aside, from its offset parent's outer edge, as a phone's layout is told
 * from its parent's: the offset, which starts inside the parent's border, and that border.
 */
const layoutOf = (element: HTMLElement): LayoutRectangle => {
  const parent = element.offsetParent as HTMLElement | null
  return {
    x: element.offsetLeft + (parent?.clientLeft ?? 0),
    y: element.offsetTop + (parent?.clientTop ?? 0),
    width: element.offsetWidth,
    height: element.offsetHeight,
  }
}

/** What a view that is not listening reads again after a render: nothing. */
const doNothing = () => {}

const isSameLayout = (a: LayoutRectangle, b: LayoutRectangle) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height

/**
 * `onLayout` on the web, as React Native calls it: once from a layout effect, then whenever the element
 * changes size, and after a render that moved it (a sibling before it grew, which no resize of its own
 * tells). The layout is the element's box, transforms aside, from its offset parent's outer edge (its
 * border included, as a phone's).
 */
export const withLayout: WithLayout = (component) => {
  function Laid({
    onLayout,
    ref,
    ...props
  }: Record<string, unknown> & {
    onLayout?: (event: LayoutEvent) => void
    ref?: Ref<HTMLElement>
  }) {
    const node = useRef<HTMLElement | null>(null)
    const latest = useRef(onLayout)
    // Read again after each render while listening: the layout is told again when it moved.
    const recheck = useRef(doNothing)
    const isListening = onLayout !== undefined
    useLayoutEffect(() => {
      latest.current = onLayout
    })
    useLayoutEffect(() => {
      const element = node.current
      if (!isListening || !element) return
      let last = layoutOf(element)
      const report = () => {
        last = layoutOf(element)
        latest.current?.({ nativeEvent: { layout: last } })
      }
      report()
      recheck.current = () => {
        if (!isSameLayout(layoutOf(element), last)) report()
      }
      const observer = new ResizeObserver(report)
      observer.observe(element)
      return () => {
        observer.disconnect()
        recheck.current = doNothing
      }
    }, [isListening])
    useLayoutEffect(() => recheck.current())
    const merged = useCallback(
      (element: HTMLElement | null) => {
        node.current = element
        assign(ref, element)
      },
      [ref]
    )
    return createElement(component, { ...props, ref: merged } as never)
  }
  return Laid as never
}
