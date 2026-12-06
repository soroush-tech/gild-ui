import type { ThemeLayout, ThemePalette } from '@gild-ui/core/theme'
import { baseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'
import { radii } from './themePieces'
import type { ThemeComponents } from '@gild-ui/react'

export type Looks = ThemeComponents

const components = { Button: { defaultProps: { size: 'sm' as const } } }

// Pieces of the themes typed with a key of the theme: once the themes are registered, with the
// type of their scale.
const layout: ThemeLayout = { lg: { content: { maxWidth: '1344px' } } }
const palette = {
  primary: { main: '#00b25f', light: '#66ffb2', dark: '#007a3d', contrastText: '#000' },
} satisfies Partial<ThemePalette>
const scheme: 'light' | 'dark' = 'light'

export const themes = defineThemes({
  light: createTheme(baseTheme, { name: 'light', colorScheme: scheme, layout, palette, radii }),
  dark: createTheme(baseTheme, {
    name: 'dark',
  }),
}, components)

export default themes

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
