import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { light } from './light'

// The studio's dark theme, on its light one: it takes the light theme's neutrals, made for light
// surfaces, so its labels turn pale. Reported, both groups.
export const dark = createTheme(light, {
  name: 'studio-dark',
  colorScheme: 'dark',
  background: darkTheme.background,
  text: darkTheme.text,
})

export const themes = defineThemes({ light, dark }, {})
