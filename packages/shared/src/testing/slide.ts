// What the tests of `Slide` on each platform lay out alike. jsdom lays nothing out: the node sits at
// 100, 50 and is 200 wide and 80 tall.

/** Where the node sits, and its size. */
export const slideRect = { left: 100, top: 50, width: 200, height: 80 }

/** The box `getBoundingClientRect` gives for the node: `slideRect`, with its edges. */
export const slideBox = {
  ...slideRect,
  right: slideRect.left + slideRect.width,
  bottom: slideRect.top + slideRect.height,
  x: slideRect.left,
  y: slideRect.top,
  toJSON: () => ({}),
}

/** The transform that moves the node out of the window by each edge, read from the window. */
export const slideOffsets = () => ({
  down: `translateY(${window.innerHeight - slideRect.top}px)`,
  up: `translateY(${-(slideRect.top + slideRect.height)}px)`,
  right: `translateX(${window.innerWidth - slideRect.left}px)`,
  left: `translateX(${-(slideRect.left + slideRect.width)}px)`,
})
