// What a finger presses on a phone. A control drawn smaller than a fingertip - an icon of 16 points
// beside a tab, a chip's ✕ - is pressed over a larger area than it shows: the platform's `hitSlop` of
// its `Pressable` grows the area round it, and nothing it draws moves.

/** The least side, in points, of an area a finger presses: 44, as iOS's guidelines and WCAG 2.5.5 ask. */
export const TOUCH_TARGET = 44

/** How far, in points, a press is felt outside each edge of a pressable: a phone's `hitSlop`. */
export interface TouchSlop {
  top: number
  bottom: number
  left: number
  right: number
}

/**
 * The `hitSlop` that makes a pressable of `width` by `height` points one of at least `TOUCH_TARGET` on
 * each side: half of what a side lacks beyond each of its edges, none where a side is long enough.
 */
export const touchSlop = (width: number, height: number = width): TouchSlop => {
  const across = Math.max(0, (TOUCH_TARGET - width) / 2)
  const down = Math.max(0, (TOUCH_TARGET - height) / 2)
  return { top: down, bottom: down, left: across, right: across }
}
