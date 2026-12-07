import type { Theme } from '@soroush.tech/design-system'
import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'
import { radii } from './themePieces'

export type Looks = Theme['components']

const components = { Button: { defaultProps: { size: 'sm' as const } } }

// Pieces of the themes typed with a key of the theme: once the themes are registered, with the
// type of their scale.
const layout: Theme['layout'] = { lg: { content: { maxWidth: '1344px' } } }
const palette = {
  primary: { main: '#00b25f', light: '#66ffb2', dark: '#007a3d', contrastText: '#000' },
} satisfies Partial<Theme['palette']>
const scheme: Theme['colorScheme'] = 'light'

const themes = {
  light: createTheme(baseTheme, { name: 'light', components, colorScheme: scheme, layout, palette, radii }),
  dark: createTheme(baseTheme, {
    name: 'dark',
    components,
  }),
}

export default themes
