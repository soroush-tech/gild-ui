import { themeDefault } from '@gild-ui/core/theme'
import type { SnackbarAnchorOrigin, SnackbarShape } from '@gild-ui/shared/props/Snackbar'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { elevationStyle } from '../base/elevation'
import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'

/** What the root's styles read. */
export interface SnackbarRootStyleProps {
  anchorOrigin: SnackbarAnchorOrigin
  layer: keyof Theme['zOrder']
}

const ALONG = { start: 'flex-start', center: 'center', end: 'flex-end' } as const

/**
 * Where the root is, and the press it lets through: fixed on the web, absolute in its layer on a phone.
 * In an object style, as the touch rule of a layer is a phone's: a view of the web (react-native-web)
 * draws `box-none` from a style it compiles, and drops it from one a function gives.
 */
export const snackbarRootPlace: SharedStyleObject = {
  web: { position: 'fixed', pointerEvents: 'none' },
  native: { position: 'absolute', pointerEvents: 'box-none' },
}

/**
 * The root: a row along the top or the bottom of the window, `space[3]` in from its edges, the message
 * at its start, centre or end (`start` and `end` follow the page's direction), on its layer. It lets a
 * press through to the page and to the message: fixed on the web, absolute in its layer on a phone.
 */
export const snackbarRootStyles: SharedStyleFunction<StyleTheme, SnackbarRootStyleProps> = ({
  theme,
  anchorOrigin: { vertical, horizontal },
  layer,
}) => ({
  zIndex: theme.zOrder[layer],
  display: 'flex',
  flexDirection: 'row',
  justifyContent: ALONG[horizontal],
  ...(vertical === 'top' ? { top: theme.space[3] } : { bottom: theme.space[3] }),
  insetInlineStart: theme.space[3],
  insetInlineEnd: theme.space[3],
})

/** What the content's styles read. */
export interface SnackbarContentStyleProps {
  shape: SnackbarShape
  borderRadius?: keyof Theme['radii']
  bg?: keyof Theme['background']
  textColor?: keyof Theme['text']
}

/** The colour of the message: its `textColor`, else the theme's default, else `initial`. */
export const snackbarTextColor = (theme: Pick<Theme, 'text' | 'defaults'>, textColor?: string) =>
  theme.text[(textColor ?? themeDefault(theme, 'textColor', 'initial')) as keyof Theme['text']]

/**
 * The surface: a row of the message and the action, its shape, its colours and its shadow, never wider
 * than the root. On the web its type is inherited by its text; a phone's text takes it from its scope.
 */
export const snackbarContentStyles: SharedStyleFunction<StyleTheme, SnackbarContentStyleProps> = ({
  theme,
  shape,
  borderRadius,
  bg,
  textColor,
}) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.space[2],
  boxSizing: 'border-box',
  maxWidth: '100%',
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  pointerEvents: 'auto',
  borderRadius: {
    square: 0,
    pill: 9999,
    rounded: theme.radii[borderRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')],
  }[shape],
  backgroundColor: theme.background[bg ?? 'modal'],
  web: {
    minWidth: '18rem',
    color: snackbarTextColor(theme, textColor),
    fontFamily: theme.fonts.body,
    fontSize: theme.fontSizes[1],
    lineHeight: theme.lineHeights.base,
  },
  native: { minWidth: 288 },
})

/** The surface's shadow: the theme's sixth, the platform's on a phone. */
export const snackbarShadowStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) =>
  elevationStyle(theme, 6)

/** The message: it takes the room the action leaves. */
export const snackbarMessageStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  flex: 1,
  minWidth: 0,
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
})

/** The action: a row at the end. */
export const snackbarActionStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  flexShrink: 0,
  gap: theme.space[1],
  marginInlineStart: 'auto',
})
