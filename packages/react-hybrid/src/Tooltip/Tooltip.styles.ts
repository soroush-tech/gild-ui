import { keep } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import { TOOLTIP_ARROW, type TooltipArrowState } from '@gild-ui/shared/dom/tooltip'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { elevationStyle } from '../base/elevation'
import type { LiveNumber } from '../base'
import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'

/** Where the surface was placed, which a phone styles (the web writes it on the element). */
export interface TooltipPlaced {
  top: number
  left: number
}

/** What the surface's styles read. */
export interface TooltipSurfaceStyleProps {
  layer: keyof Theme['zOrder']
  isInteractive: boolean
  borderRadius?: keyof Theme['radii']
  bg?: keyof Theme['background']
  textColor?: keyof Theme['text']
  placed: TooltipPlaced | null
}

type SurfaceStyle = SharedStyleFunction<StyleTheme, TooltipSurfaceStyleProps>

/** The colour of the tooltip's text: its `textColor`, else the theme's default, else `initial`. */
export const tooltipTextColor = (theme: Pick<Theme, 'text' | 'defaults'>, textColor?: string) =>
  theme.text[(textColor ?? themeDefault(theme, 'textColor', 'initial')) as keyof Theme['text']]

/**
 * The surface, on its layer, with its padding, corners, colour and a width a hint reads at; one that
 * cannot be used lets a press through. On the web it is fixed in the window and placed by `left` in the
 * window's pixels (which the right-to-left plugin leaves, `keep`), hidden until placed, its type
 * inherited by its text. On a phone it is absolute in its layer, placed from the style, see-through
 * until placed; its text takes the type from its scope.
 */
export const tooltipSurfaceStyles: SurfaceStyle = ({
  theme,
  layer,
  isInteractive,
  borderRadius,
  bg,
  textColor,
  placed,
}) => ({
  zIndex: theme.zOrder[layer],
  boxSizing: 'border-box',
  paddingTop: theme.space[0.5],
  paddingBottom: theme.space[0.5],
  paddingLeft: theme.space[1],
  paddingRight: theme.space[1],
  borderRadius: theme.radii[borderRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')],
  backgroundColor: theme.background[bg ?? 'modal'],
  ...(!isInteractive && { pointerEvents: 'none' }),
  web: {
    position: 'fixed',
    top: 0,
    left: keep(0),
    ...(placed === null && { visibility: 'hidden' }),
    maxWidth: '20rem',
    color: tooltipTextColor(theme, textColor),
    fontFamily: theme.fonts.body,
    fontSize: theme.fontSizes[0],
    lineHeight: theme.lineHeights.base,
    overflowWrap: 'break-word',
  },
  native: {
    position: 'absolute',
    maxWidth: 320,
    ...(placed === null ? { opacity: 0 } : { top: placed.top, left: placed.left }),
  },
})

/** The surface's shadow: the theme's fourth, the platform's on a phone. */
export const tooltipShadowStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) =>
  elevationStyle(theme, 4)

/** A disabled control, or a phone's view that takes no press, is wrapped: the tooltip listens on this. */
export const tooltipTargetStyles: SharedStyleObject = {
  web: { display: 'inline-grid' },
  native: { alignSelf: 'flex-start' },
}

/**
 * What the arrow's styles read: the side of the child it points from, how far along (a live value on
 * the web, so the arrow is one class wherever it points; the number on a phone), and its colour.
 */
export interface TooltipArrowStyleProps extends Omit<TooltipArrowState, 'offset'> {
  offset: LiveNumber
  bg?: keyof Theme['background']
}

/**
 * The arrow: it sticks out of the edge of the tooltip that faces the child, `offset` along it, in the
 * surface's colour. Its sides are the page's, measured from the surface's left edge (`keep`). On the web
 * the offset reads a CSS variable, in pixels.
 */
export const tooltipArrowStyles: SharedStyleFunction<StyleTheme, TooltipArrowStyleProps> = ({
  theme,
  side,
  offset,
  bg,
}) => {
  const half = TOOLTIP_ARROW / 2
  const edge = (along: string | number) =>
    ({
      top: { bottom: -half, left: keep(along) },
      bottom: { top: -half, left: keep(along) },
      left: { right: keep(-half), top: along },
      right: { left: keep(-half), top: along },
    })[side]
  return {
    position: 'absolute',
    width: TOOLTIP_ARROW,
    height: TOOLTIP_ARROW,
    backgroundColor: theme.background[bg ?? 'modal'],
    transform: 'rotate(45deg)',
    pointerEvents: 'none',
    web: edge(`calc(${offset} * 1px - ${half}px)`),
    // A phone's offset is the number itself (`useLiveNumber`), never a live value.
    native: edge((offset as number) - half),
  }
}
