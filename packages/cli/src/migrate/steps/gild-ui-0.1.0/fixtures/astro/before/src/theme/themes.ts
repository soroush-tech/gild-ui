import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'

const dark = createTheme(baseTheme, { name: 'dark', colorScheme: 'dark' })
const light = createTheme(baseTheme, { name: 'light', colorScheme: 'light' })

export const themes = { dark, light }
