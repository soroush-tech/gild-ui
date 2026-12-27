import type { StyleTheme, Theme } from '../theme/themes'
import { themeDefault } from '@gild-ui/core/theme'
import { get } from '@soroush.tech/styled-system'

/** The least width of a field that does not fill its row: `theme.defaults.inputMinWidth`, else `'12rem'`. */
export const getInputMinWidth = (theme: StyleTheme) => themeDefault(theme, 'inputMinWidth', '12rem')

/**
 * The keyboard focus ring of every input - the one the border takes on focus: the error color
 * while it is in error, else the field's own color.
 */
export const getFocusRing = (theme: StyleTheme, color: keyof Theme['palette'], isError = false) => {
  const ring = isError ? 'error' : color
  const ringColor = get(theme, `palette.${ring}.main`)
  return { outline: `2px solid ${ringColor}`, outlineOffset: '2px' }
}

/**
 * The background of a form input, in every variant: the surface of `background` its `bg` names, else
 * the theme's `defaults.inputBg`, else `control.paper`, the paper of the form inputs.
 */
export const getInputPaper = (
  theme: Parameters<typeof themeDefault>[0],
  bg?: keyof Theme['background']
): string => {
  const surface = bg ?? theme.defaults?.inputBg
  return get(theme, surface === undefined ? 'control.paper' : `background.${surface}`)
}
