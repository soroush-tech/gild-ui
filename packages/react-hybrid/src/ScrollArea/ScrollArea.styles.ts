import type { ScrollAxes, ScrollAxis } from '@gild-ui/shared/props/ScrollArea'
import {
  divide,
  subtract,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import type { LivePercent } from '../base'

/**
 * The frame: it grows in its container, and no further than it, or `maxHeight`, allows. The thumbs
 * show while the pointer is anywhere over it on the web, or the keyboard's focus is inside it.
 */
export const scrollAreaRootStyles: SharedStyleObject = {
  position: 'relative',
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 'auto',
  minWidth: 0,
  minHeight: 0,
  web: {
    display: 'flex',
    '&:hover > [data-scroll-track] > [data-scroll-thumb], &:focus-within > [data-scroll-track] > [data-scroll-thumb]':
      { opacity: 1 },
  },
}

/**
 * The box that scrolls, as long as its content and no longer than the frame. On the web an axis it
 * scrolls stops the wheel there; one it does not passes it on to the area around it.
 */
export const scrollAreaViewportStyles: SharedStyleFunction<StyleTheme, { axes: ScrollAxes }> = ({
  axes,
}) => ({
  flexShrink: 1,
  minWidth: 0,
  minHeight: 0,
  web: {
    flexGrow: 1,
    flexBasis: 0,
    overscrollBehaviorX: axes === 'y' ? 'auto' : 'none',
    overscrollBehaviorY: axes === 'x' ? 'auto' : 'none',
  },
  native: { flexGrow: 0 },
})

/** What a track reads. */
export interface ScrollAreaTrackStyleProps {
  isDragging: boolean
  axis: ScrollAxis
}

/**
 * A track down the end edge (the right, the left right to left) or along the bottom. On the web it is
 * faint until it is hovered or dragged, with a line on its inner edge; on a phone it takes no touch.
 */
export const scrollAreaTrackStyles: SharedStyleFunction<StyleTheme, ScrollAreaTrackStyleProps> = ({
  theme,
  isDragging,
  axis,
}) => {
  const line = isDragging ? theme.border.default : 'transparent'
  const thin = theme.borderWidths.thin
  return {
    position: 'absolute',
    bottom: 0,
    ...(axis === 'y'
      ? { top: 0, insetInlineEnd: 0, width: theme.space[1.25] }
      : { left: 0, right: 0, height: theme.space[1.25] }),
    backgroundColor: isDragging ? theme.background.scrollbarTrack : 'transparent',
    web: {
      ...(axis === 'y'
        ? {
            borderInlineStartWidth: thin,
            borderInlineStartStyle: 'solid',
            borderInlineStartColor: line,
          }
        : { borderTopWidth: thin, borderTopStyle: 'solid', borderTopColor: line }),
      '&:hover': {
        borderColor: theme.border.default,
        backgroundColor: theme.background.scrollbarTrack,
      },
    },
    native: { pointerEvents: 'none' },
  }
}

/**
 * What a thumb reads: whether it shows, and where it sits on its track, in percent: a live value on the
 * web, so the thumb is one class wherever it is; the percentage on a phone.
 */
export interface ScrollAreaThumbStyleProps {
  isShown: boolean
  axis: ScrollAxis
  start: LivePercent
  size: LivePercent
}

/**
 * The thumb, centred across its track: hidden until the area scrolls, the thumb is dragged, or (on the
 * web) the pointer is over the area or the keyboard's focus inside it.
 */
export const scrollAreaThumbStyles: SharedStyleFunction<StyleTheme, ScrollAreaThumbStyleProps> = ({
  theme,
  isShown,
  axis,
  start,
  size,
}) => {
  const across = theme.space[0.75]
  // Centred in the track; on the web its inner edge is a line, inside which the thumb is placed.
  const inset = divide(subtract(theme.space[1.25], across), 2)
  const webInset = subtract(inset, theme.borderWidths.thin)
  return {
    position: 'absolute',
    ...(axis === 'y'
      ? { insetInlineStart: inset, width: across, top: start, height: size }
      : { top: inset, height: across, insetInlineStart: start, width: size }),
    borderRadius: 9999,
    backgroundColor: theme.background.scrollbar,
    opacity: isShown ? 1 : 0,
    ...transition({ property: 'opacity', duration: theme.transitions.duration.short }),
    web: {
      ...(axis === 'y' ? { insetInlineStart: webInset } : { top: webInset }),
      '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
    },
  }
}
