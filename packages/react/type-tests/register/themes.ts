// The theme file of an app: the themes, and the one registration line, in Gild UI. It adds a token
// of its own (`chart`), which the cases read where the engine hands out the theme.
import { baseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react'
import { asIs, defineTheme } from '@gild-ui/react/engine'

// `chart.grid` is a raw part of the app's own, marked where it is written; `defineTheme` writes it into `$modes`.
const light = defineTheme(
  createTheme(baseTheme, {
    palette: {
      brand: { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' },
    },
    chart: asIs({ grid: '#e5e7eb' }),
    space: { huge: '6rem' },
  })
)

const dark = defineTheme(
  createTheme(baseTheme, {
    palette: {
      brand: { main: '#3ddc97', light: '#7ae8b9', dark: '#1fa86f', contrastText: '#06231a' },
    },
    chart: asIs({ grid: '#2a2f2e' }),
    space: { huge: '6rem' },
  })
)

export const themes = defineThemes({ light, dark }, {
  Button: {
    defaultProps: { variant: 'pill' },
    variants: [
      {
        props: { variant: 'pill' },
        style: ({ theme }) => ({ borderRadius: theme.radii.lg }),
      },
    ],
  },
  Tabs: {
    variants: [
      {
        props: { variant: 'segmented' },
        style: ({ theme }) => ({ borderRadius: theme.radii.md }),
      },
      {
        props: { variant: 'pill' },
        style: ({ theme, ownerState }) => ({
          borderRadius: theme.radii.lg,
          opacity: ownerState.fullWidth ? 1 : 0.9,
        }),
      },
    ],
  },
} satisfies ThemeComponents)

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
