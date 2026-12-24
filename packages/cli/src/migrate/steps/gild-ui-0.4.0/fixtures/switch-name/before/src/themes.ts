import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

const themes = defineThemes({
  light: createTheme(lightTheme, {}),
  dark: createTheme(darkTheme, {}),
})

export default themes
