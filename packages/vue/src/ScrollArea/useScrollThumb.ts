import { onBeforeUnmount, onMounted, ref, shallowRef, type Ref, type ShallowRef } from 'vue'
import { followThumb, pressTrack, type Thumb } from '@gild-ui/shared/dom/scrollThumb'
import type { ScrollAxis } from '@gild-ui/shared/props/ScrollArea'

/** The thumb of a scrolling box on one axis, and the pointer-down that drags it or pages. */
export interface ScrollThumb {
  /** `null` while nothing overflows on this axis: no track is drawn. */
  thumb: ShallowRef<Thumb | null>
  /** For the track: on the thumb it drags; elsewhere it pages one view toward the pointer. */
  onTrackPointerDown: (event: PointerEvent) => void
  /** Whether the thumb is being dragged, which holds it shown while the pointer leaves. */
  isDragging: Ref<boolean>
}

/**
 * Follows the box `box` holds along `axis`, from when the component is mounted: its thumb is measured
 * again when it scrolls and when it or its content changes size. A press on the thumb drags it; a
 * press on the track pages toward it, as a native track. Call it in `setup`.
 */
export function useScrollThumb(box: Ref<HTMLElement | null>, axis: ScrollAxis): ScrollThumb {
  const thumb = shallowRef<Thumb | null>(null)
  const isDragging = ref(false)
  let stopFollowing: (() => void) | undefined
  // The end of a drag in progress, so unmounting ends it.
  let stopDrag: (() => void) | null = null

  onMounted(() => {
    stopFollowing = followThumb(box.value as HTMLElement, axis, (measured) => {
      thumb.value = measured
    })
  })
  onBeforeUnmount(() => {
    stopFollowing?.()
    stopDrag?.()
  })

  const onTrackPointerDown = (event: PointerEvent) => {
    const end = pressTrack(event, box.value as HTMLElement, axis, thumb.value, () => {
      stopDrag = null
      isDragging.value = false
    })
    if (end === null) return
    stopDrag = end
    isDragging.value = true
  }

  return { thumb, onTrackPointerDown, isDragging }
}
