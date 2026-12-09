import { keep } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import type { MenuPaperStyleProps as SharedMenuPaperStyleProps } from '@gild-ui/shared/styles/Menu'
import { elevationStyle } from '../base/elevation'
import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'

/** Where a list was placed in its layer, and how high it may grow there. */
export interface MenuPlaced {
  top: number
  left: number
  /** The layer's height, less the margin at both ends. */
  maxHeight: number
}

/** What the surface's styles read: the shared props, and where it was placed, which a phone styles. */
export interface MenuPaperStyleProps extends SharedMenuPaperStyleProps {
  placed: MenuPlaced | null
}

type PaperStyle = SharedStyleFunction<StyleTheme, MenuPaperStyleProps>

/**
 * The surface a `Paper` would draw, on an element that can be placed: on its layer, at least a width a
 * label reads at, a column whose list scrolls, see-through until placed. On the web it is fixed in the
 * window, placed by `left` in the window's pixels (which the right-to-left plugin leaves, `keep`), as
 * high as the window allows. On a phone it is absolute in its layer, placed from the style, as high as
 * the layer allows.
 */
const menuPaperLook: PaperStyle = ({ theme, layer, margin, borderRadius, placed }) => ({
  zIndex: theme.zOrder[layer],
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: theme.background[themeDefault(theme, 'surfaceBg', 'paper')],
  borderRadius: theme.radii[borderRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')],
  ...(placed === null && { opacity: 0 }),
  web: {
    position: 'fixed',
    top: 0,
    left: keep(0),
    boxSizing: 'border-box',
    minWidth: '10rem',
    maxHeight: `calc(100vh - ${2 * margin}px)`,
    overflowX: 'hidden',
    overflowY: 'hidden',
  },
  native: {
    position: 'absolute',
    minWidth: 160,
    ...(placed !== null && { top: placed.top, left: placed.left, maxHeight: placed.maxHeight }),
  },
})

/** The shadow of the surface: `elevation`, a `box-shadow` on the web, the platform's shadow on a phone. */
const menuPaperElevation: PaperStyle = ({ theme, elevation }) => elevationStyle(theme, elevation)

/** The styles of the surface, in the order they are written. */
export const menuPaperStyles = [menuPaperLook, menuPaperElevation] as const

/** The scrolling box of the surface: it shrinks to the surface's height, and scrolls the rows past it. */
export const menuScrollStyles: SharedStyleObject = { flexShrink: 1, minHeight: 0 }
