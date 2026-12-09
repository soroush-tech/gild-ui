import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { pressTrack } from '@gild-ui/shared/dom/scrollThumb'
import type { UseScrollbarDrag } from './scrollbarDrag.types'

/** The drag of a drawn scrollbar on the web: the thumb drags, the track pages, as a browser's own. */
export const useScrollbarDrag: UseScrollbarDrag = (viewport, axis, thumb) => {
  const [isDragging, setIsDragging] = useState(false)
  // The end of a drag in progress, so unmounting ends it.
  const stopDrag = useRef<(() => void) | null>(null)
  useEffect(() => () => stopDrag.current?.(), [])
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    const end = pressTrack(event, viewport.current as HTMLElement, axis, thumb, () => {
      stopDrag.current = null
      setIsDragging(false)
    })
    if (end === null) return
    stopDrag.current = end
    setIsDragging(true)
  }
  return { isDragging, onPointerDown: onPointerDown as (event: never) => void }
}
