import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'

/** What the positioner reads: where it was placed, which a phone styles (the web writes it on the element). */
export interface PopoverPositionerStyleProps {
  placement: { top: number | null; left: number | null; transformOrigin?: string } | null
}

/**
 * The measured, placed wrapper, see-through, so the surface inside owns the look and its rounded corners
 * are never clipped; hidden until it is first placed. A phone takes its place from the style.
 */
export const popoverPositionerStyles: SharedStyleFunction<
  StyleTheme,
  PopoverPositionerStyleProps
> = ({ placement }) => ({
  position: 'absolute',
  ...(placement === null && { opacity: 0 }),
  native:
    placement === null
      ? {}
      : {
          ...(placement.top !== null && { top: placement.top }),
          ...(placement.left !== null && { left: placement.left }),
          transformOrigin: placement.transformOrigin,
        },
})

/**
 * The surface: it scrolls what does not fit, and keeps a gap to the window's edges, on the web; a
 * phone's keeps inside its layer and clips (content that may be taller goes in a `ScrollView`).
 */
export const popoverSurfaceStyles: SharedStyleObject = {
  minWidth: 16,
  minHeight: 16,
  web: {
    overflowY: 'auto',
    overflowX: 'hidden',
    maxWidth: 'calc(100vw - 32px)',
    maxHeight: 'calc(100vh - 32px)',
    outlineWidth: 0,
  },
  native: { overflow: 'hidden', maxWidth: '100%', maxHeight: '100%' },
}
