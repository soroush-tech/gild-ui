import { transition } from '@umber-style/motion'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { get, system, space } from '@soroush.tech/styled-system'
import type { ScrollAxes, ScrollAxis } from '../props/ScrollArea'
import type { LiveValue } from '@umber-style/core'
import type { StyleTheme } from '../theme/themes'

const layoutSystem = system({
  width: true,
  minWidth: true,
  maxWidth: true,
  height: true,
  minHeight: true,
  maxHeight: true,
})

export const scrollAreaShouldForwardProp = createShouldForwardProp([...props])
export const scrollAreaViewportShouldForwardProp = createShouldForwardProp(['axes'])
export const scrollAreaTrackShouldForwardProp = createShouldForwardProp(['isDragging', 'axis'])
export const scrollAreaThumbShouldForwardProp = createShouldForwardProp([
  'isShown',
  'axis',
  'start',
  'size',
])

/** The style props of the root: its space, and its width and height. */
export const scrollAreaSystemProps = [space, layoutSystem]

// The thumbs show while the pointer is anywhere over the area, or focus is inside it.
export const scrollAreaRootStyles = {
  position: 'relative',
  display: 'flex',
  flex: '1 1 auto',
  minWidth: 0,
  minHeight: 0,
  '&:hover > [data-scroll-track] > [data-scroll-thumb], &:focus-within > [data-scroll-track] > [data-scroll-thumb]':
    { opacity: 1 },
} as const

// The box that scrolls, with the native scrollbar off: the overlay draws one instead.
export const scrollAreaViewportStyles = ({ axes }: { axes: ScrollAxes }) => ({
  flex: 1,
  minWidth: 0,
  minHeight: 0,
  overflowX: axes === 'y' ? 'hidden' : 'auto',
  overflowY: axes === 'x' ? 'hidden' : 'auto',
  // An axis it scrolls stops there; one it does not passes the wheel on to the area around it.
  overscrollBehaviorX: axes === 'y' ? 'auto' : 'none',
  overscrollBehaviorY: axes === 'x' ? 'auto' : 'none',
  scrollbarWidth: 'none',
  '&::-webkit-scrollbar': { display: 'none' },
})

// A track along the end edge - the right, the left in a right-to-left page, where a browser draws
// its own - or along the bottom: faint until it is hovered or dragged.
export const scrollAreaTrackStyles = ({
  theme,
  isDragging,
  axis,
}: {
  theme: StyleTheme
  isDragging: boolean
  axis: ScrollAxis
}) => {
  const line = `${theme.borderWidths.thin} solid ${isDragging ? get(theme, 'border.default') : 'transparent'}`
  return {
    position: 'absolute',
    ...(axis === 'y'
      ? { top: 0, insetInlineEnd: 0, bottom: 0, width: theme.space[1.25], borderInlineStart: line }
      : { left: 0, right: 0, bottom: 0, height: theme.space[1.25], borderTop: line }),
    backgroundColor: isDragging ? get(theme, 'background.scrollbarTrack') : 'transparent',
    '&:hover': {
      borderColor: get(theme, 'border.default'),
      backgroundColor: get(theme, 'background.scrollbarTrack'),
    },
  }
}

// The thumb: hidden until the pointer is over the area or it has the keyboard focus. `start` and
// `size` are the live values of the platform (a CSS variable), so a scroll writes no rule.
export const scrollAreaThumbStyles = ({
  theme,
  isShown,
  axis,
  start,
  size,
}: {
  theme: StyleTheme
  isShown: boolean
  axis: ScrollAxis
  start: LiveValue
  size: LiveValue
}) => {
  // Centred in the track, whose inner edge is a line.
  const inset = `calc((${theme.space[1.25]} - ${theme.space[0.75]}) / 2 - ${theme.borderWidths.thin})`
  return {
    position: 'absolute',
    ...(axis === 'y'
      ? { insetInlineStart: inset, width: theme.space[0.75], top: start, height: size }
      : { top: inset, height: theme.space[0.75], insetInlineStart: start, width: size }),
    borderRadius: '9999px',
    backgroundColor: get(theme, 'background.scrollbar'),
    opacity: isShown ? 1 : 0,
    ...transition({ property: 'opacity', duration: theme.transitions.duration.short }),
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  }
}
