// Each way a 2.x app annotates a theme with `Theme`: every annotation of a value built as a theme
// goes, and a parameter typed `Theme` keeps it.
import { baseTheme, createTheme, type Theme as AppTheme } from '@gild-ui/core/theme'

const light = createTheme(baseTheme, { name: 'light' })

export const dark = createTheme(baseTheme, { name: 'dark' })

export const contrast = { ...baseTheme, name: 'contrast' }

export const themes = { light, dark, contrast }

export const spaceOf = (theme: AppTheme) => theme.space
