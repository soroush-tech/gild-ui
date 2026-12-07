import { darkTheme as darkBaseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'

const darkTheme = createTheme(darkBaseTheme, { name: 'dark', colorScheme: 'dark' })
const lightTheme = createTheme(darkBaseTheme, { name: 'light', colorScheme: 'light' })

export const themes = defineThemes({ dark: darkTheme, light: lightTheme }, {})

const { dark, light } = themes

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}

// Style props take raw values (p="13px") as in 2.x; remove this block and they take only your themes' tokens: https://github.com/soroush-tech/gild-ui/blob/main/packages/react/docs/theming.md#defining-and-registering-your-themes
declare module '@soroush.tech/styled-system' {
  interface Register {
    values: 'wide'
  }
}
