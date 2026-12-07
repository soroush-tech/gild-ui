import { darkTheme, createTheme, defineThemes } from '@gild-ui/core/theme'

export const themes = defineThemes({
  light: createTheme(darkTheme, { name: 'light', colorScheme: 'light' }),
  dark: createTheme(darkTheme, { name: 'dark', colorScheme: 'dark' }),
}, {})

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
