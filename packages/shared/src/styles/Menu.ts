import { get, system } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import type { PaperElevation } from '../props/Paper'
import type { StyleTheme, Theme } from '../theme/themes'

/** A value a right-to-left plugin leaves as it is: the engine's `keep()`, on the web. */
type Pin = <T extends string | number>(value: T) => T

const unpinned: Pin = (value) => value

/** Shrink-wraps the trigger, so its box is the trigger's - the list is placed against it. */
export const menuRootStyles = { display: 'inline-flex' } as const

/** Lays nothing out of its own: the target keeps its place, and the list is fixed in the window. */
export const contextMenuRootStyles = { display: 'contents' } as const

/** What the surface of a menu's list takes. */
export interface MenuPaperStyleProps {
  elevation: PaperElevation
  layer: keyof Theme['zOrder']
  /** The least room to the window's edge, in pixels - the list never grows past it. */
  margin: number
  /** Corner radius - resolves against `theme.radii`. Default: `theme.defaults.surfaceRadius`, else square. */
  borderRadius?: keyof Theme['radii']
}

/** The surface keeps its own props to itself. */
export const menuPaperShouldForwardProp = (prop: string) =>
  !['elevation', 'layer', 'margin', 'borderRadius'].includes(prop)

/** The look of the surface, every platform's: its layer, its least width, its colour and corners. */
export const menuPaperLook = ({
  theme,
  layer,
  borderRadius,
}: MenuPaperStyleProps & { theme: StyleTheme }) => ({
  zIndex: theme.zOrder[layer],
  minWidth: '10rem',
  backgroundColor: get(theme, `background.${themeDefault(theme, 'surfaceBg', 'paper')}`),
  borderRadius: getSurfaceRadius(theme, borderRadius),
})

/**
 * The surface a `Paper` would draw, on an element that can be placed: fixed in the window, as high
 * as the window allows, scrolling a long list. Placed by `left` in the window's pixels, which the
 * plugin must not turn into a `right` (`pin`), and hidden until it is placed.
 */
export const menuPaperStyles =
  (pin: Pin = unpinned) =>
  (props: MenuPaperStyleProps & { theme: StyleTheme }) => {
    const look = menuPaperLook(props)
    return {
      position: 'fixed',
      top: 0,
      left: pin(0),
      zIndex: look.zIndex,
      minWidth: look.minWidth,
      maxHeight: `calc(100vh - ${2 * props.margin}px)`,
      overflowY: 'auto',
      backgroundColor: look.backgroundColor,
      borderRadius: look.borderRadius,
      // Hidden until placed, so it never shows at the wrong spot.
      visibility: 'hidden',
    } as const
  }

/** The shadow of the surface: `elevation`, a `theme.shadows` key. */
export const menuPaperElevation = system({
  elevation: { property: 'boxShadow', scale: 'shadows' },
})
