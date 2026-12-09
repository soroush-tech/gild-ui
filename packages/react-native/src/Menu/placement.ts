import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { computeAnchoredPosition, placementRect } from '@gild-ui/shared/dom/anchoredPlacement'
import { getMenuOrigins } from '@gild-ui/shared/dom/menu'
import type { MenuAlign } from '@gild-ui/shared/props/Menu'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'

/** A native view, measured where it sits in the window. */
export interface Measurable {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void
}

export interface NativeMenuPlacementOptions {
  isOpen: boolean
  /** The view the list opens under: the menu's trigger. */
  anchor: RefObject<Measurable | null>
  /** A point of the window to open at instead - a context menu opens where it was pressed. */
  point?: PopoverPosition | null
  align: MenuAlign
  /** The least room between the list and the window's edge, in points. */
  margin: number
}

/**
 * Where a menu's list goes on a phone: the layer it is drawn on and the anchor are measured in the
 * window (`measureInWindow`), the list's own size is laid out, and the list is placed under its anchor
 * - or at its point - by the web's arithmetic, flipped above it for want of room and kept `margin`
 * from the edges, in the layer's coordinates. `null` until it has been measured.
 */
export function useNativeMenuPlacement({
  isOpen,
  anchor,
  point = null,
  align,
  margin,
}: NativeMenuPlacementOptions) {
  const layer = useRef<Measurable | null>(null)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const [placed, setPlaced] = useState<{ top: number; left: number } | null>(null)
  const top = point?.top
  const left = point?.left

  const place = useCallback(() => {
    const host = layer.current
    if (!host || !size) return
    host.measureInWindow((x, y, width, height) => {
      const at = (anchorRect: ReturnType<typeof placementRect>, isPoint: boolean) =>
        setPlaced(
          computeAnchoredPosition({
            context: { anchorRect, surfaceSize: size, viewport: { width, height }, isRtl: false },
            origins: getMenuOrigins('below', align, false),
            margin,
            point: isPoint ? { top: anchorRect.top, left: anchorRect.left } : null,
          })
        )
      // A point of the window, in the layer's coordinates.
      if (top !== undefined && left !== undefined) {
        at(placementRect(top - y, left - x, 0, 0), true)
        return
      }
      anchor.current?.measureInWindow((ax, ay, aw, ah) =>
        at(placementRect(ay - y, ax - x, aw, ah), false)
      )
    })
  }, [size, anchor, top, left, align, margin])

  useEffect(() => {
    if (isOpen) place()
  }, [isOpen, place])
  // Closed, it is placed afresh the next time it opens.
  const [wasOpen, setWasOpen] = useState(isOpen)
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen)
    if (!isOpen) {
      setPlaced(null)
      setSize(null)
    }
  }

  return {
    placed,
    layerRef: (node: unknown) => {
      layer.current = node as Measurable | null
    },
    /** The layer is laid out again when the window turns: placed again then. */
    onLayerLayout: () => place(),
    onSurfaceLayout: ({ nativeEvent }: LayoutChangeEvent) =>
      setSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height }),
  }
}
