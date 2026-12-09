'use client'

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { followThumb, pressTrack, type Thumb } from '@gild-ui/shared/dom/scrollThumb'
import type { ScrollAxis } from '@gild-ui/shared/props/ScrollArea'

export type { ScrollAxis } from '@gild-ui/shared/props/ScrollArea'

/** The thumb of a scrolling box on one axis, and the pointer-down that drags it or pages. */
export interface ScrollThumb {
  /** `null` while nothing overflows on this axis: no track is drawn. */
  thumb: Thumb | null
  /** For the track: on the thumb it drags; elsewhere it pages one view toward the pointer. */
  onTrackPointerDown: (event: PointerEvent<HTMLElement>) => void
  /** Whether the thumb is being dragged, which holds it shown while the pointer leaves. */
  isDragging: boolean
}

/**
 * Follows the box `ref` holds along `axis`: its thumb is measured again when it scrolls and when
 * it or its content changes size. A press on the thumb drags it, with the pointer captured so the
 * drag goes on wherever the pointer goes; a press on the track pages toward it, as a native track.
 */
export function useScrollThumb(ref: RefObject<HTMLElement | null>, axis: ScrollAxis): ScrollThumb {
  const [thumb, setThumb] = useState<Thumb | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => followThumb(ref.current as HTMLElement, axis, setThumb), [ref, axis])

  // The end of a drag in progress, so unmounting ends it.
  const stopDrag = useRef<(() => void) | null>(null)
  useEffect(() => () => stopDrag.current?.(), [])

  const onTrackPointerDown = (event: PointerEvent<HTMLElement>) => {
    const end = pressTrack(event, ref.current as HTMLElement, axis, thumb, () => {
      stopDrag.current = null
      setIsDragging(false)
    })
    if (end === null) return
    stopDrag.current = end
    setIsDragging(true)
  }

  return { thumb, onTrackPointerDown, isDragging }
}
