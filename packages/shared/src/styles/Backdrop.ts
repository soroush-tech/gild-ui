/**
 * Full-viewport scrim. Sits behind the modal content (z-index -1) and is purely visual:
 * `pointer-events: none` lets wheel and click pass through to the modal root, so the root (the scroll
 * container in `scroll="body"`) handles both.
 */
export const backdropStyles = {
  position: 'fixed',
  inset: 0,
  zIndex: -1,
  pointerEvents: 'none',
} as const
