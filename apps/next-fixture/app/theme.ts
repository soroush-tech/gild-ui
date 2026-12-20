import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react'
import { syntaxDark, syntaxLight } from '@gild-ui/react-markdown/CodeBlock'

// The app's themes: `setup.ts` configures the engine with one of them, and `Providers` (a client
// component) renders them all, so the server and the browser hold the same `components` and `defaults`.
const brand = { defaults: { surfaceRadius: 'lg' } } as const

const light = createTheme(lightTheme, {
  ...brand,
  palette: {
    brand: { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' },
  },
  background: { primary: '#ffffff', paper: '#f4f1ee', secondary: '#f7f7f7', default: '#e8e8e8' },
  text: { initial: '#1a1a1a', primary: '#0a7a5a', secondary: '#555555' },
  syntax: syntaxLight,
})

const dark = createTheme(darkTheme, {
  ...brand,
  palette: {
    brand: { main: '#3ddc97', light: '#7ae8b9', dark: '#1fa86f', contrastText: '#06231a' },
  },
  syntax: syntaxDark,
})

export const themes = defineThemes({ light, dark }, {
  Card: {
    variants: [
      {
        props: { variant: 'interactive' },
        style: ({ theme }) => ({ borderLeft: `4px solid ${theme.palette.primary.main}` }),
      },
    ],
  },
} satisfies ThemeComponents)

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
