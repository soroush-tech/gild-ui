// Each way a 2.x app annotates a theme with `Theme`: every annotation of a value built as a theme
// goes, and a parameter typed `Theme` keeps it.
import { baseTheme, createTheme, type Theme as AppTheme } from '@soroush.tech/design-system/theme'

const light: AppTheme = createTheme(baseTheme, { name: 'light' })

export const dark = createTheme(baseTheme, { name: 'dark' }) satisfies AppTheme

export const contrast: AppTheme = { ...baseTheme, name: 'contrast' }

export const themes: Record<string, AppTheme> = { light, dark, contrast }

export const spaceOf = (theme: AppTheme) => theme.space
