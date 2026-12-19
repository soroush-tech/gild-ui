import {
  createTheme,
  defineThemes,
  lightTheme,
  spacing,
} from '@gild-ui/core/theme'
import { shared } from './shared'

const step = 12
const own = { md: '6px' }

export const themes = defineThemes({
  light: {
    ...lightTheme,
    name: 'light',
    radii: { ...lightTheme.radii, ...own, sq: '0', round: '50%', soft: '0.5em' },
    borderWidths: { ...lightTheme.borderWidths, hairline: '.5px' },
    fontSizes: [12, 14, 16, 20, 24, 32, 48],
    letterSpacings: { ...lightTheme.letterSpacings, wide: '0.06em', label: '-0.5px' },
    space: { ...lightTheme.space, 1: `8px`, 2: spacing(2), 3: `${step * 2}px`, auto: 'auto' },
    avatar: { sm: '28px', md: '2.5rem', lg: 'min(10vw, 48px)', xl: '4rem' },
    breakpoints: { ...lightTheme.breakpoints, sm: '640px', md: '960px' },
    layout: {
      ...lightTheme.layout,
      xs: {
        bars: { top: 8, bottom: '56px' },
        panels: { start: { mode: 'hidden', width: '300px', railWidth: 9 } },
        content: { columns: 4, margin: 2, gutter: 2, mode: 'fluid', maxWidth: '100%' },
      },
    },
    blur: '8px',
  },
  dark: createTheme(lightTheme, shared),
})
