import { themeDefault } from '@gild-ui/core/theme'
import type { TextInputVariant } from '@gild-ui/shared/props/TextInput'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { getInputPaper } from '@gild-ui/shared/styles/inputStyles'

// The frame a phone's input fields share - TextInput's and NumberInput's: its border color, and the
// ground and borders of its variant.

/** The border of a field: the error's, else its color's `light` at rest and `main` with the focus. */
export const fieldBorderColor = (
  theme: StyleTheme,
  color: keyof Theme['palette'],
  isError: boolean | undefined,
  key: 'light' | 'main'
) => (isError ? theme.palette.error.main : theme.palette[color][key])

/** The least width, the ground and the borders of a field of `variant`, its borders in `border`. */
export const fieldSurface = (theme: StyleTheme, variant: TextInputVariant, border: string) => {
  const outline = { borderStyle: 'solid', borderColor: border } as const
  const borders = {
    outlined: { borderWidth: theme.borderWidths.thin, ...outline },
    underline: { borderBottomWidth: theme.borderWidths.thin, ...outline },
    default: {},
    text: {},
  }
  return {
    minWidth: themeDefault(theme, 'inputMinWidth', '12rem'),
    backgroundColor: variant === 'text' ? 'transparent' : getInputPaper(theme),
    ...borders[variant],
  }
}
