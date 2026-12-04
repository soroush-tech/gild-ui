import { baseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'

const darkTheme = createTheme(baseTheme, { name: 'dark', colorScheme: 'dark' })
const lightTheme = createTheme(baseTheme, { name: 'light', colorScheme: 'light' })

export const themes = defineThemes({ dark: darkTheme, light: lightTheme }, {})

const { dark, light } = themes
