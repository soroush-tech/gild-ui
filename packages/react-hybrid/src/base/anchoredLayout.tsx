import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { placementRect } from '@gild-ui/shared/dom/anchoredPlacement'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import type { AnchoredLayoutPlacement, UseAnchoredLayout } from './anchoredLayout.types'

/** The anchor itself, or what a function of it returns. */
const resolve = (anchor: unknown): HTMLElement | null =>
  ((typeof anchor === 'function' ? anchor() : anchor) as HTMLElement | null | undefined) ?? null

/** Whether two placements are the same, so a placement that changes nothing sets no state. */
const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Writes where the surface goes on the element, and moves it back by what a containing block shifts it. */
const write = (surface: HTMLElement, placement: AnchoredLayoutPlacement) => {
  const { top, left, transformOrigin } = placement
  if (transformOrigin !== undefined) surface.style.transformOrigin = transformOrigin
  if (top !== null) surface.style.top = `${top}px`
  if (left !== null) surface.style.left = `${left}px`
  if (top === null || left === null) return
  // An ancestor with a transform, a filter or containment (a zoom, a sliding drawer) makes itself the
  // surface's containing block, so `fixed` no longer measures from the window: where it landed tells
  // by how much. Unlaid out (no size) or scaled, the box measured is not its own, and it stays.
  const landed = surface.getBoundingClientRect()
  const isOwnBox = surface.offsetWidth > 0 && Math.round(landed.width) === surface.offsetWidth
  const shiftTop = Math.round(landed.top - top)
  const shiftLeft = Math.round(landed.left - left)
  if (!isOwnBox || (shiftTop === 0 && shiftLeft === 0)) return
  surface.style.top = `${top - shiftTop}px`
  surface.style.left = `${left - shiftLeft}px`
}

/**
 * Places the surface on the web: before paint on every render while open (content changes its size),
 * and on a resize or any scroll, from the anchor's `getBoundingClientRect`, the surface's size and the
 * window; right to left by the anchor's (or the surface's) nearest `dir`.
 */
export const useAnchoredLayout: UseAnchoredLayout = ({ isOpen, anchor, point = null, compute }) => {
  const surfaceRef = useRef<HTMLElement | null>(null)
  const [placement, setPlacement] = useState<ReturnType<typeof compute>>(null)
  const latest = useRef({ anchor, point, compute })
  const place = useCallback(() => {
    const surface = surfaceRef.current
    // A resize or a scroll can land between the surface's removal and its listeners'.
    if (!surface) return
    const { anchor, point, compute } = latest.current
    const element = resolve(anchor)
    const rect = element?.getBoundingClientRect()
    const next = compute({
      anchorRect: rect ? placementRect(rect.top, rect.left, rect.width, rect.height) : null,
      point,
      surfaceSize: { width: surface.offsetWidth, height: surface.offsetHeight },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      isRtl: isRtl(element ?? surface),
    })
    if (next) write(surface, next)
    setPlacement((current) => (isSame(current, next) ? current : next))
  }, [])
  // Closed, it is placed afresh the next time it opens.
  if (!isOpen && placement !== null) setPlacement(null)

  useLayoutEffect(() => {
    latest.current = { anchor, point, compute }
    if (isOpen) place()
  })
  useEffect(() => {
    if (!isOpen) return
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [isOpen, place])
  return { placement, surfaceRef, surfaceProps: {}, layerProps: {}, update: place }
}
