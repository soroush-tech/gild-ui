import { baseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'

const lightTheme = createTheme(baseTheme, { name: 'light' })

const darkTheme = createTheme(baseTheme, { name: 'dark' })

export const themes = defineThemes({ light: lightTheme, dark: darkTheme }, {})

export const { light, dark } = themes

export default themes
