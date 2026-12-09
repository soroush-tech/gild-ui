import { onMounted, onUpdated, ref, watch, type Ref } from 'vue'
import { placeAnchoredSurface } from '@gild-ui/shared/dom/anchoredPlacement'
import { getMenuPlacementOrigins, isMenuFlipped } from '@gild-ui/shared/dom/menu'
import type { MenuAlign, MenuPlacement } from '@gild-ui/shared/props/Menu'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'

export interface MenuPlacementOptions {
  isOpen: () => boolean
  /** The element the list opens against: its trigger, or its row. With a point, only its direction is read. */
  anchor: () => HTMLElement | null
  /** A point in the window to open at instead - a context menu opens where it was asked for. */
  point?: () => PopoverPosition | null
  /** The `position: fixed` surface to place. */
  surface: () => HTMLElement | null
  placement: MenuPlacement
  align: () => MenuAlign
  /** The least room between the list and the window's edge, in pixels. */
  margin: () => number
}

/**
 * Places a menu's `position: fixed` surface in the window next to its anchor, after every render
 * while open and again on resize and on any scroll. A submenu with room on neither side of its row
 * opens under it instead. Gives whether a list beside its row opened the other way for want of room.
 * Call it in `setup`.
 */
export function useMenuPlacement({
  isOpen,
  anchor,
  point = () => null,
  surface,
  placement,
  align,
  margin,
}: MenuPlacementOptions): Ref<boolean> {
  const isFlipped = ref(false)
  const place = () => {
    if (!isOpen()) return
    const placed = placeAnchoredSurface({
      anchor: anchor(),
      point: point(),
      surface: surface(),
      getOrigins: (context) => getMenuPlacementOrigins(placement, align(), margin(), context),
      margin: margin(),
    })
    if (placed && placement === 'beside')
      isFlipped.value = isMenuFlipped(placement, align(), margin(), placed)
  }
  onMounted(place)
  onUpdated(place)
  // Listens while open; the cleanup runs as it closes and as the component unmounts.
  watch(
    isOpen,
    (open, _, onCleanup) => {
      if (!open) return
      window.addEventListener('resize', place)
      window.addEventListener('scroll', place, true)
      onCleanup(() => {
        window.removeEventListener('resize', place)
        window.removeEventListener('scroll', place, true)
      })
    },
    { immediate: true }
  )
  return isFlipped
}
