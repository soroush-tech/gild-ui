import { useCallback, useEffect, useRef, useState } from 'react'
import { I18nManager } from 'react-native'
import { placementRect } from '@gild-ui/shared/dom/anchoredPlacement'
import type { LayoutEvent } from './types'
import type { UseAnchoredLayout } from './anchoredLayout.types'

/** A view a phone measures in the window. */
interface Measurable {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void
}

type Size = { width: number; height: number }

/** The anchor itself, or what a function of it returns. */
const resolve = (anchor: unknown): Measurable | null =>
  ((typeof anchor === 'function' ? anchor() : anchor) as Measurable | null | undefined) ?? null

/** Whether two placements are the same, so a placement that changes nothing sets no state. */
const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** The size of a laid-out view. */
const sizeOf = ({ nativeEvent }: LayoutEvent): Size => ({
  width: nativeEvent.layout.width,
  height: nativeEvent.layout.height,
})

/**
 * Places the surface on a phone: on every render while open and when the layer or the surface is laid
 * out, the layer and the anchor measured in the window and the anchor (or the point) turned into the
 * layer's coordinates; right to left as the app lays out. The placement is state, for the component's
 * `native` style.
 */
export const useAnchoredLayout: UseAnchoredLayout = ({ isOpen, anchor, point = null, compute }) => {
  const surfaceRef = useRef<HTMLElement | null>(null)
  const layerRef = useRef<Measurable | null>(null)
  const sizes = useRef<{ layer: Size | null; surface: Size | null }>({ layer: null, surface: null })
  const [placement, setPlacement] = useState<ReturnType<typeof compute>>(null)
  const latest = useRef({ anchor, point, compute })
  const measure = useCallback(() => {
    const { layer, surface } = sizes.current
    // Both are laid out first: the layer's view is held by then.
    if (!layer || !surface) return
    const { anchor, point, compute } = latest.current
    layerRef.current!.measureInWindow((x, y) => {
      const place = (anchorRect: ReturnType<typeof placementRect> | null) => {
        const next = compute({
          anchorRect,
          point: point && { top: point.top - y, left: point.left - x },
          surfaceSize: surface,
          viewport: layer,
          isRtl: I18nManager.isRTL,
        })
        setPlacement((current) => (isSame(current, next) ? current : next))
      }
      const element = resolve(anchor)
      if (!element) {
        place(null)
        return
      }
      element.measureInWindow((ax, ay, width, height) =>
        place(placementRect(ay - y, ax - x, width, height))
      )
    })
  }, [])
  // Closed, it is placed afresh the next time it opens.
  if (!isOpen && placement !== null) setPlacement(null)

  useEffect(() => {
    latest.current = { anchor, point, compute }
    if (isOpen) measure()
  })
  return {
    placement,
    surfaceRef,
    surfaceProps: {
      onLayout: (event) => {
        sizes.current.surface = sizeOf(event)
        measure()
      },
    },
    layerProps: {
      layerRef,
      onLayout: (event) => {
        sizes.current.layer = sizeOf(event)
        measure()
      },
    },
    update: measure,
  }
}
