import { createElement, useCallback, useLayoutEffect, useRef, type Ref } from 'react'
import type { LayoutEvent, WithLayout } from './types'

/** Gives `node` to a ref of any kind. */
const assign = <T,>(ref: Ref<T> | undefined, node: T | null) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

/**
 * `onLayout` on the web, as React Native calls it: once from a layout effect, then whenever the element
 * changes size. The layout is the element's box, transforms aside, from its offset parent.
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
    const isListening = onLayout !== undefined
    useLayoutEffect(() => {
      latest.current = onLayout
    })
    useLayoutEffect(() => {
      const element = node.current
      if (!isListening || !element) return
      const report = () => {
        const { offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height } = element
        latest.current?.({ nativeEvent: { layout: { x, y, width, height } } })
      }
      report()
      const observer = new ResizeObserver(report)
      observer.observe(element)
      return () => observer.disconnect()
    }, [isListening])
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
