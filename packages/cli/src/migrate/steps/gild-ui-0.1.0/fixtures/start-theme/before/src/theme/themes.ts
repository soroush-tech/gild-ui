import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'

export const light = createTheme(baseTheme, { name: 'light' })

export const dark = createTheme(baseTheme, { name: 'dark' })

const themes = { light, dark }

export default themes
