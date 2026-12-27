import { keep } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import type {
  SelectBackgroundToken,
  SelectColor,
  SelectSize,
  SelectTextColor,
  SelectVariant,
} from '@gild-ui/shared/props/Select'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { elevationStyle } from '../base/elevation'
import type { LiveNumber } from '../base'
import {
  at,
  state,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { namesStates, onState } from '../style/states'
import { variantBorders } from '../TextInput/TextInput.styles'
import { getInputPaper } from '@gild-ui/shared/styles/inputStyles'

/** What the field's styles read: its resolved props. */
export interface SelectTriggerStyleProps {
  variant: SelectVariant
  sizeToken: SelectSize
  color: SelectColor
  textColor?: SelectTextColor
  /** The field's surface; none is `control.paper` (or the theme's `defaults.inputBg`). */
  bg?: SelectBackgroundToken
  error: boolean
  disabled: boolean
  fullWidth: boolean
  borderRadius?: keyof Theme['radii']
  open: boolean
}

/** Where the list was placed, which a phone styles (the web writes `top` and `left` on the element), and its least width. */
export interface SelectPlaced {
  top: number | null
  left: number | null
  /**
   * The field's width: the list is as wide at the least. A live value on the web, so the list is one
   * class whatever the width is; the number on a phone.
   */
  minWidth: LiveNumber
}

/** What the surface of the list reads. */
export interface SelectPaperStyleProps {
  bg?: SelectBackgroundToken
  surfaceRadius?: keyof Theme['radii']
  placed: SelectPlaced | null
}

/** The colour of the field's value and icon: the text colour, else the palette's `main`. */
export const selectTone = (
  theme: Pick<Theme, 'text' | 'palette'>,
  { color, textColor }: Pick<SelectTriggerStyleProps, 'color' | 'textColor'>
) => (textColor ? theme.text[textColor] : theme.palette[color].main)

/** Named, so a phone's pressable reports the press to the field's style, which names it inside a function. */
const triggerStates: SharedStyleObject = namesStates('pressed')

/**
 * The field: a row of the value and the icon, the borders of its variant (`light` at rest, `main` while
 * the list is open, the error's in error), its corners (only the `default` and `outlined` fields), the
 * ground of `bg` (none for `text`), the paddings of its size, its width and disabled look. The web's
 * field sets the colour and the type its value inherits, takes the accent with the focus and draws the
 * keyboard's ring; a phone's takes it while a finger holds it.
 */
const selectTrigger: SharedStyleFunction<StyleTheme, SelectTriggerStyleProps> = ({
  theme,
  variant,
  sizeToken,
  color,
  textColor,
  bg,
  error,
  disabled,
  fullWidth,
  borderRadius,
  open,
}) => {
  const s = theme.sizes[sizeToken]
  const rest = error ? theme.palette.error.main : theme.palette[color].light
  const active = error ? theme.palette.error.main : theme.palette[color].main
  const minWidth = themeDefault(theme, 'inputMinWidth', '12rem')
  const hasRadius = (variant === 'default' || variant === 'outlined') && borderRadius !== undefined
  return {
    position: 'relative',
    boxSizing: 'border-box',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space[1],
    backgroundColor: variant === 'text' ? 'transparent' : getInputPaper(theme, bg),
    borderColor: open ? active : rest,
    borderRadius: theme.radii[hasRadius ? borderRadius : 'sq'],
    ...variantBorders(theme, variant),
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    // A size's left and right are its start and end, which a right-to-left layout turns round.
    paddingInlineStart: theme.space[s.paddingLeft],
    paddingInlineEnd: theme.space[s.paddingRight],
    ...(fullWidth ? { width: '100%' } : { alignSelf: 'flex-start' }),
    ...(disabled && { opacity: 0.5 }),
    ...onState('focused', {
      outlineWidth: 2,
      outlineStyle: 'solid',
      outlineColor: active,
      outlineOffset: 2,
    }),
    web: {
      display: fullWidth ? 'flex' : 'inline-flex',
      minWidth,
      outlineStyle: 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      textAlign: 'start',
      ...transition({ property: 'border-color', duration: 150, easing: 'ease' }),
      color: selectTone(theme, { color, textColor }),
      fontFamily: theme.fonts.body,
      fontSize: theme.fontSizes[s.fontSize],
      lineHeight: theme.lineHeights.base,
      '&:focus': { borderColor: active },
    },
    native: {
      minWidth: lengthInPoints(minWidth),
      ...at(state('pressed'), { borderColor: active }),
    },
  }
}

/** The styles of the field, in the order they are written. */
export const selectTriggerStyles = [triggerStates, selectTrigger] as const

/**
 * The value area: a column of the ghost labels over the value, which takes the room the icon leaves,
 * sized by its content (the widest label, with the ghost), or by the value alone with `autoWidth`.
 */
export const selectValueAreaStyles: SharedStyleObject = {
  flexDirection: 'column',
  flexGrow: 1,
  flexShrink: 1,
  minWidth: 0,
  web: { display: 'flex' },
}

/** The ghost labels: every label, unseen and of no height, so the widest sets the field's width. */
export const selectValueGhostStyles: SharedStyleObject = {
  flexDirection: 'column',
  height: 0,
  overflow: 'hidden',
  opacity: 0,
  web: { display: 'flex', visibility: 'hidden' },
}

/** The visible value: one line, cut with an ellipsis (`lines`). */
export const selectValueStyles: SharedStyleObject = { minWidth: 0 }

/**
 * The surface of the list, on the modal layer, with the field's ground and corners (the theme's
 * `surfaceRadius` by default) and the eighth shadow, at least as wide as the field. On the web it is
 * fixed in the window and placed by `left` in the window's pixels (which the right-to-left plugin
 * leaves, `keep`), hidden until placed, its least width from a CSS variable, and cuts off the list. On
 * a phone it is absolute in its layer, placed from the style, see-through until placed; it draws the
 * shadow, so it does not cut off the list (iOS draws no shadow outside a view that clips): the list cuts
 * itself off to the same corners.
 */
const selectPaper: SharedStyleFunction<StyleTheme, SelectPaperStyleProps> = ({
  theme,
  bg,
  surfaceRadius,
  placed,
}) => ({
  zIndex: theme.zOrder.modal,
  boxSizing: 'border-box',
  flexDirection: 'column',
  borderRadius: theme.radii[surfaceRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')],
  backgroundColor: getInputPaper(theme, bg),
  web: {
    display: 'flex',
    overflow: 'hidden',
    position: 'fixed',
    top: 0,
    left: keep(0),
    ...(placed === null
      ? { visibility: 'hidden' }
      : { minWidth: `calc(${placed.minWidth} * 1px)` }),
  },
  native: {
    position: 'absolute',
    ...(placed === null
      ? { opacity: 0 }
      : // A phone's least width is the number itself (`useLiveNumber`), never a live value.
        { top: placed.top, left: placed.left, minWidth: placed.minWidth as number }),
  },
})

/** The surface's shadow: the theme's eighth, the platform's on a phone. */
const selectPaperShadow: SharedStyleFunction<StyleTheme, object> = ({ theme }) =>
  elevationStyle(theme, 8)

/** The styles of the list's surface, in the order they are written. */
export const selectPaperStyles = [selectPaper, selectPaperShadow] as const

/** What the list is drawn from: the corners of the surface around it, which a phone cuts it off to. */
export interface SelectListboxStyleProps {
  surfaceRadius?: keyof Theme['radii']
}

/**
 * The list, which scrolls inside the surface: a column of its options past 16rem (256 points on a
 * phone), a little room above and below them, no bullets on the web. On a phone it is cut off to the
 * surface's corners, which the surface, drawing the shadow, does not do.
 */
export const selectListboxStyles: SharedStyleFunction<StyleTheme, SelectListboxStyleProps> = ({
  theme,
  surfaceRadius,
}) => ({
  flexGrow: 0,
  flexShrink: 1,
  flexDirection: 'column',
  marginTop: 0,
  marginRight: 0,
  marginBottom: 0,
  marginLeft: 0,
  paddingLeft: 0,
  paddingRight: 0,
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  web: { display: 'flex', listStyle: 'none', maxHeight: '16rem' },
  native: {
    maxHeight: 256,
    overflow: 'hidden',
    borderRadius: theme.radii[surfaceRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')],
  },
})
