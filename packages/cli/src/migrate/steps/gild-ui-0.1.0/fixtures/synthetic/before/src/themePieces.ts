// A piece of the themes in a file of its own, which the themes file imports.
import type { Theme } from '@soroush.tech/design-system'

export const radii: Theme['radii'] = { sq: '0', sm: '4px', md: '8px', lg: '16px' }
// A key the theme of Gild UI does not have: it stays, reported.
export const diagram: Theme['mermaid'] = { theme: 'dark' }
// A parameter reads the app's theme, as it should: it stays.
export const pick = (palette: Theme['palette']) => palette.primary
