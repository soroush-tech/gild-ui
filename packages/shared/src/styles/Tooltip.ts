import { subtract, type LiveValue } from '@umber-style/core'
import { createShouldForwardProp } from './shouldForwardProp'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import { TOOLTIP_ARROW, type TooltipArrowSide } from '../dom/tooltip'
import type { StyleTheme, Theme } from '../theme/themes'

/** A value a right-to-left plugin leaves as it is: the engine's `keep()`, on the web. */
type Pin = <T extends string | number>(value: T) => T

const unpinned: Pin = (value) => value

/** The surface keeps its own props to itself. */
export const tooltipSurfaceShouldForwardProp = createShouldForwardProp([
  'layer',
  'isInteractive',
  'borderRadius',
  'bg',
  'textColor',
])

/** What the surface's styles read. */
export interface TooltipSurfaceStyleProps {
  theme: StyleTheme
  layer: keyof Theme['zOrder']
  isInteractive: boolean
  borderRadius?: keyof Theme['radii']
  bg?: keyof Theme['background']
  textColor?: keyof Theme['text']
}

/**
 * The look of the surface, every platform's: its padding, corners, shadow, colours and text. It sits
 * on its layer, and keeps to a width a hint reads at.
 */
export const tooltipSurfaceLook = ({
  theme,
  layer,
  borderRadius,
  bg,
  textColor,
}: TooltipSurfaceStyleProps) => ({
  zIndex: theme.zOrder[layer],
  padding: `${theme.space[0.5]} ${theme.space[1]}`,
  borderRadius: getSurfaceRadius(theme, borderRadius),
  boxShadow: theme.shadows[4],
  backgroundColor: get(theme, `background.${bg ?? 'modal'}`),
  color: get(theme, `text.${textColor ?? themeDefault(theme, 'textColor', 'initial')}`),
  fontFamily: get(theme, 'fonts.body'),
  fontSize: theme.fontSizes[0],
  lineHeight: get(theme, 'lineHeights.base'),
})

/**
 * The surface on the web: fixed in the window, placed by `left` in the window's pixels - which the
 * plugin must not turn into a `right` (`pin`) - and hidden until it is placed.
 */
export const tooltipSurfaceStyles =
  (pin: Pin = unpinned) =>
  (props: TooltipSurfaceStyleProps) => {
    const look = tooltipSurfaceLook(props)
    return {
      position: 'fixed',
      // A tooltip that cannot be used is not a click target: the click goes on to what is under it.
      ...(!props.isInteractive && { pointerEvents: 'none' }),
      top: 0,
      left: pin(0),
      // Shown by the placement, as it is placed.
      visibility: 'hidden',
      zIndex: look.zIndex,
      boxSizing: 'border-box',
      maxWidth: '20rem',
      padding: look.padding,
      borderRadius: look.borderRadius,
      boxShadow: look.boxShadow,
      backgroundColor: look.backgroundColor,
      color: look.color,
      fontFamily: look.fontFamily,
      fontSize: look.fontSize,
      lineHeight: look.lineHeight,
      overflowWrap: 'break-word',
    } as const
  }

/** The text a persistent description points at: there for assistive technology, not to be seen. */
export const tooltipDescriptionStyles = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  border: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const

/** A disabled control sends no pointer events of its own, so the tooltip listens on this wrapper. */
export const tooltipTargetStyles = { display: 'inline-grid' } as const

/** The arrow keeps where it is to itself. */
export const tooltipArrowShouldForwardProp = (prop: string) => prop !== 'side' && prop !== 'offset'

/** What the arrow's styles read: the side of the child it points from, and how far along its edge. */
export interface TooltipArrowStyleProps {
  side: TooltipArrowSide
  /** A live value on the web, so an arrow that moves with the tooltip is no new class; a number on a phone. */
  offset: LiveValue | number
}

/**
 * The arrow: it sticks out of the edge of the tooltip that faces the child, `offset` along it. Its
 * sides are the page's, measured from the tooltip's left edge, so the plugin leaves them (`pin`).
 */
export const tooltipArrowStyles =
  (pin: Pin = unpinned) =>
  ({ side, offset }: TooltipArrowStyleProps) => {
    const half = TOOLTIP_ARROW / 2
    const along = subtract(offset, half)
    const edge = {
      top: { bottom: -half, left: pin(along) },
      bottom: { top: -half, left: pin(along) },
      left: { right: pin(-half), top: along },
      right: { left: pin(-half), top: along },
    }[side]
    return {
      position: 'absolute',
      width: TOOLTIP_ARROW,
      height: TOOLTIP_ARROW,
      // The surface's own background, whatever it was given.
      backgroundColor: 'inherit',
      transform: 'rotate(45deg)',
      pointerEvents: 'none',
      ...edge,
    } as const
  }
