import type { SharedStyleObject } from '../engine/styleEngine'

/**
 * Over the whole of what holds it. On the web it covers the window, behind the content of a modal
 * (`z-index: -1`), and is purely visual: a press goes through it to the modal's root, which handles it
 * (`pointer-events: none`). A phone has no `fixed`: it covers the view it is in, laid behind the content
 * by the order of the views, and the press is its own.
 */
export const backdropStyles: SharedStyleObject = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  web: { position: 'fixed', zIndex: -1, pointerEvents: 'none' },
  native: { position: 'absolute' },
}
