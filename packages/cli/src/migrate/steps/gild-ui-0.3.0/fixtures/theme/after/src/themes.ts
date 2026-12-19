import {
  createTheme,
  defineThemes,
  lightTheme,
  spacing,
  px,
  rem,
} from '@gild-ui/core/theme'
import { shared } from './shared'

const step = 12
const own = { md: '6px' }

export const themes = defineThemes({
  light: {
    ...lightTheme,
    name: 'light',
    radii: { ...lightTheme.radii, ...own, sq: px(0), round: '50%', soft: '0.5em' },
    borderWidths: { ...lightTheme.borderWidths, hairline: px(0.5) },
    fontSizes: [12, 14, 16, 20, 24, 32, 48],
    letterSpacings: { ...lightTheme.letterSpacings, wide: '0.06em', label: px(-0.5) },
    space: { ...lightTheme.space, 1: px(8), 2: spacing(2), 3: `${step * 2}px`, auto: 'auto' },
    avatar: { sm: px(28), md: rem(2.5), lg: 'min(10vw, 48px)', xl: rem(4) },
    breakpoints: { ...lightTheme.breakpoints, sm: px(640), md: px(960) },
    layout: {
      ...lightTheme.layout,
      xs: {
        bars: { top: 8, bottom: px(56) },
        panels: { start: { mode: 'hidden', width: px(300), railWidth: 9 } },
        content: { columns: 4, margin: 2, gutter: 2, mode: 'fluid', maxWidth: '100%' },
      },
    },
    blur: px(8),
  },
  dark: createTheme(lightTheme, shared),
})
