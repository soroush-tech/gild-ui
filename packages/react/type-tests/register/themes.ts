// The theme file of an app: the themes, and the one registration line, in Gild UI. It adds a token
// of its own (`chart`), which the cases read where the engine hands out the theme, and a key to
// every scale a component prop reads (`tokens`), which `tokens.tsx` passes to those props.
import { baseTheme, createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react'
import { asIs, defineTheme } from '@gild-ui/react/engine'

// `chart.grid` is a raw part of the app's own, marked where it is written; `defineTheme` writes it into `$modes`.
// The keys only these themes have, one on each scale a component prop reads; no declaration names
// them. `createTheme` adds a key to the open scales (`palette`, `sizes`, `radii`, `text`, ...); the
// others take theirs on the base the themes are built from.
const base = {
  ...darkTheme,
  borderWidths: { ...baseTheme.borderWidths, heavy: '4px' },
  zOrder: { ...baseTheme.zOrder, popup: 1500 },
  avatar: { ...baseTheme.avatar, xxl: '96px' },
  icon: { ...baseTheme.icon, giant: '40px' },
  transitions: {
    ...baseTheme.transitions,
    easing: { ...baseTheme.transitions.easing, bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
  },
  typography: {
    ...baseTheme.typography,
    display: { element: 'h1', fontSize: 9, fontWeight: 'bold' },
  },
}
const light = defineTheme(
  createTheme(base, {
    palette: {
      brand: { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' },
      'brand-primary': {
        main: '#1d4ed8',
        light: '#60a5fa',
        dark: '#1e3a8a',
        contrastText: '#ffffff',
      },
    },
    chart: asIs({ grid: '#e5e7eb' }),
    space: { huge: '6rem' },
    sizes: {
      jumbo: { paddingTop: 2, paddingBottom: 2, paddingLeft: 4, paddingRight: 4, fontSize: 5 },
    },
    radii: { blob: '24px' },
    text: { accent: '#0a7a5a' },
    background: { raised: '#f4f6f5' },
    border: { accent: '#0a7a5a' },
  })
)

const dark = defineTheme(
  createTheme(base, {
    palette: {
      brand: { main: '#3ddc97', light: '#7ae8b9', dark: '#1fa86f', contrastText: '#06231a' },
      'brand-primary': {
        main: '#93c5fd',
        light: '#bfdbfe',
        dark: '#3b82f6',
        contrastText: '#0b1b3a',
      },
    },
    chart: asIs({ grid: '#2a2f2e' }),
    space: { huge: '6rem' },
    sizes: {
      jumbo: { paddingTop: 2, paddingBottom: 2, paddingLeft: 4, paddingRight: 4, fontSize: 5 },
    },
    radii: { blob: '24px' },
    text: { accent: '#0a7a5a' },
    background: { raised: '#f4f6f5' },
    border: { accent: '#0a7a5a' },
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
      {
        props: { variant: 'glass' },
        style: ({ theme }) => ({ backgroundColor: theme.background.glass }),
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
