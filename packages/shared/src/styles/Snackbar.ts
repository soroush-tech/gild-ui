import { createShouldForwardProp } from './shouldForwardProp'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getShapeRadius, getSurfaceRadius } from '@gild-ui/core/utils'
import type { SnackbarAnchorOrigin, SnackbarShape } from '../props/Snackbar'
import type { StyleTheme, Theme } from '../theme/themes'

/** Where a snackbar sits when it is not told: the bottom of the start side. */
export const snackbarAnchorDefault: SnackbarAnchorOrigin = {
  vertical: 'bottom',
  horizontal: 'start',
}

export const snackbarRootShouldForwardProp = createShouldForwardProp(['anchorOrigin', 'layer'])

/** The root: a place in a corner of the window, on its layer, that lets the pointer through. */
export const snackbarRootStyles = ({
  theme,
  anchorOrigin,
  layer,
}: {
  theme: StyleTheme
  anchorOrigin: SnackbarAnchorOrigin
  layer: keyof Theme['zOrder']
}) => {
  const { vertical, horizontal } = anchorOrigin
  return {
    position: 'fixed' as const,
    zIndex: theme.zOrder[layer],
    display: 'flex',
    // The root is only a place: the pointer goes through it to the page, and to the content.
    pointerEvents: 'none' as const,
    [vertical]: theme.space[3],
    ...(horizontal === 'center'
      ? { left: 0, right: 0, justifyContent: 'center' }
      : {
          [horizontal === 'start' ? 'insetInlineStart' : 'insetInlineEnd']: theme.space[3],
        }),
  }
}

export const snackbarContentShouldForwardProp = createShouldForwardProp([
  'shape',
  'borderRadius',
  'bg',
  'textColor',
])

/** The surface of a snackbar: its shape, its shadow, its colors and its text. */
export const snackbarContentStyles = ({
  theme,
  shape,
  borderRadius,
  bg,
  textColor,
}: {
  theme: StyleTheme
  shape: SnackbarShape
  borderRadius?: keyof Theme['radii']
  bg?: keyof Theme['background']
  textColor?: keyof Theme['text']
}) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[2],
  boxSizing: 'border-box' as const,
  minWidth: '18rem',
  maxWidth: `calc(100vw - ${theme.space[3]} - ${theme.space[3]})`,
  padding: `${theme.space[1]} ${theme.space[2]}`,
  pointerEvents: 'auto' as const,
  borderRadius: getShapeRadius(shape, getSurfaceRadius(theme, borderRadius)),
  boxShadow: theme.shadows[6],
  backgroundColor: get(theme, `background.${bg ?? 'modal'}`),
  color: get(theme, `text.${textColor ?? themeDefault(theme, 'textColor', 'initial')}`),
  fontFamily: get(theme, 'fonts.body'),
  fontSize: theme.fontSizes[1],
  lineHeight: get(theme, 'lineHeights.base'),
})

/** The message: it takes the room the action leaves. */
export const snackbarMessageStyles = ({ theme }: { theme: StyleTheme }) => ({
  flex: 1,
  minWidth: 0,
  padding: `${theme.space[1]} 0`,
})

/** The action: a row at the end. */
export const snackbarActionStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
  gap: theme.space[1],
  marginInlineStart: 'auto',
})
