import { darkTheme as darkBaseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'
import { components } from './components'

const lightTheme = createTheme(darkBaseTheme, { name: 'light' })
const darkTheme = createTheme(darkBaseTheme, { name: 'dark' })

export const themes = defineThemes({ light: lightTheme, main: darkTheme }, components)

export const { light } = themes

const { main: dark } = themes

export const moreThemes = { light, dark, other: light }
