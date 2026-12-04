// `defineThemes` takes the themes alone: the components are optional, and the shared-keys check still holds.
import { baseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'

const light = createTheme(baseTheme, {
  palette: {
    brand: { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' },
  },
})
const dark = createTheme(baseTheme, {
  palette: {
    brand: { main: '#3ddc97', light: '#7ae8b9', dark: '#1fa86f', contrastText: '#06231a' },
  },
})

export const themes = defineThemes({ light, dark })
export const brand: string = themes.dark.palette.brand.main

// @ts-expect-error -- dark is missing palette.brand
export const mismatch = defineThemes({ light, dark: createTheme(baseTheme, {}) })
