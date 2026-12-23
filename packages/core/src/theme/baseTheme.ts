import { asIs, defineTheme, em, px, rem } from '@umber-style/core'
import { withBreakpointHelpers } from '../breakpoints'
import { spacing } from './spacing'
import type { ThemeStructure } from './shape'
import type {
  ThemeBreakpoints,
  ThemeDefaults,
  ThemeIconSizes,
  ThemeLayout,
  ThemeSizes,
  ThemeSpace,
  ThemeTypographyVariants,
} from './types'

// Every length is written with `px()` or `rem()`: the same text on the web (`'4px'`, `'1rem'`), and a
// number on a phone, where the binding converts it wherever it sits in the theme.
export const radii = {
  sq: px(0),
  sm: px(4),
  md: px(8),
  lg: px(16),
}

export const borderWidths = {
  none: px(0),
  thin: px(1),
  base: px(2),
  thick: px(4),
}

// Stacking order for layered UI. Ascending so overlays sit above the sticky header.
export const zOrder = {
  appBar: 1100,
  drawer: 1200,
  modal: 1300,
  snackbar: 1400,
  tooltip: 1500,
}

// Leaving is quicker than entering, and both ease out of the way: the user is waiting on neither.
export const transitions = {
  duration: { short: 150, standard: 250, long: 375 },
  easing: {
    standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
    enter: 'cubic-bezier(0, 0, 0.2, 1)',
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
  },
}

export const fontSizes = px(12, 14, 16, 20, 24, 32, 48)

export const lineHeights = {
  none: 1,
  tight: 1.2,
  snug: 1.35,
  base: 1.5,
  relaxed: 1.625,
  loose: 2,
}

// In em, a share of the text's own size, written with `em()`: the same text on the web (`'-0.05em'`),
// and on a phone a styled component reads it against its own font size, as the browser does.
export const letterSpacings = {
  tighter: em(-0.05),
  tight: em(-0.025),
  normal: em(0),
  wide: em(0.05),
  wider: em(0.1),
  widest: em(0.2),
}

export const fonts = {
  // 'X Variable' is the @fontsource-variable family name - the consumer's global styles load
  // the font files; the plain name is a fallback for local installs, then the generic family.
  body: "'Space Grotesk Variable', 'Space Grotesk', sans-serif",
  heading: "'Space Grotesk Variable', 'Space Grotesk', sans-serif",
  mono: "'JetBrains Mono Variable', 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
}

export const fontWeights = {
  thin: 100,
  extraLight: 200,
  light: 300,
  normal: 400,
  medium: 500,
  semiBold: 600,
  bold: 700,
  extraBold: 800,
  black: 900,
}
export const avatar = {
  sm: spacing(4),
  md: spacing(5),
  lg: spacing(6),
  xl: spacing(7),
}
// 16/20/24px at the default 16px root.
export const icon: ThemeIconSizes = {
  sm: rem(1),
  md: rem(1.25),
  lg: rem(1.5),
}
export const sizes: ThemeSizes = {
  sm: { paddingTop: 0.5, paddingBottom: 0.5, paddingLeft: 1.5, paddingRight: 1.5, fontSize: 0 },
  md: { paddingTop: 1, paddingBottom: 1, paddingLeft: 2, paddingRight: 2, fontSize: 1 },
  lg: { paddingTop: 1.5, paddingBottom: 1.5, paddingLeft: 3, paddingRight: 3, fontSize: 1 },
}
export const space: ThemeSpace = {
  0: 0,
  // Below 4px, lines are border widths (theme.borderWidths); use 0.125 and 0.25 only for a gap
  // that should be a hairline - a 1px or 2px gap the background shows through.
  0.125: spacing(0.125),
  0.25: spacing(0.25),
  0.5: spacing(0.5),
  0.75: spacing(0.75),
  1: spacing(1),
  1.25: spacing(1.25),
  1.5: spacing(1.5),
  1.75: spacing(1.75),
  2: spacing(2),
  3: spacing(3),
  4: spacing(4),
  5: spacing(5),
  6: spacing(6),
  7: spacing(7),
  8: spacing(8),
  9: spacing(9),
  10: spacing(10),
  auto: 'auto',
}

// Material 3's window classes, in px: each value is where its range starts.
export const breakpoints = withBreakpointHelpers<ThemeBreakpoints>({
  xs: px(0),
  sm: px(600),
  md: px(840),
  lg: px(1200),
  xl: px(1600),
})

// Mobile-first: `xs` is complete, each later class lists only what changes.
export const layout: ThemeLayout = {
  xs: {
    bars: { top: 8 },
    panels: {
      start: { mode: 'hidden', width: px(280), railWidth: 9 },
      end: { mode: 'hidden', width: px(360), railWidth: 9 },
    },
    content: { columns: 4, margin: 2, gutter: 2, mode: 'fluid' },
  },
  sm: {
    panels: { start: { mode: 'collapsed' } },
    content: { columns: 8, margin: 4 },
  },
  md: {
    panels: { end: { mode: 'overlay' } },
    content: { columns: 12, margin: 3, gutter: 3 },
  },
  lg: {
    panels: { end: { width: px(412) } },
    content: { mode: 'fixed', maxWidth: px(1200) },
  },
  xl: {
    panels: { start: { mode: 'inline' }, end: { mode: 'inline' } },
    content: { maxWidth: px(1600) },
  },
}

export const typography: ThemeTypographyVariants = {
  h1: { element: 'h1', fontSize: 6, fontWeight: 'bold' },
  h2: { element: 'h2', fontSize: 5, fontWeight: 'bold' },
  h3: { element: 'h3', fontSize: 4, fontWeight: 'bold' },
  h4: { element: 'h4', fontSize: 3, fontWeight: 'bold' },
  h5: { element: 'h5', fontSize: 2, fontWeight: 'bold' },
  h6: { element: 'h6', fontSize: 1, fontWeight: 'semiBold' },
  subtitle1: { element: 'h6', fontSize: 2, fontWeight: 'medium' },
  subtitle2: { element: 'h6', fontSize: 1, fontWeight: 'medium' },
  body1: { element: 'p', fontSize: 2, fontWeight: 'normal' },
  body2: { element: 'p', fontSize: 1, fontWeight: 'normal' },
  caption: { element: 'span', fontSize: 0, fontWeight: 'normal' },
  overline: {
    element: 'span',
    fontSize: 0,
    fontWeight: 'medium',
    textTransform: 'uppercase',
    letterSpacing: 'wider',
  },
  button: {
    element: 'span',
    fontSize: 1,
    fontWeight: 'medium',
    textTransform: 'uppercase',
    letterSpacing: 'wide',
  },
  inherit: {
    element: 'span',
  },
}

// The theme as `defineTheme` returns it: its type still records the parts marked `asIs`.
const definedBaseTheme = defineTheme({
  name: 'base',
  radii,
  borderWidths,
  fontSizes,
  lineHeights,
  typography: asIs(typography),
  letterSpacings,
  fontWeights,
  fonts,
  avatar,
  icon,
  sizes: asIs(sizes),
  space,
  breakpoints: asIs(breakpoints),
  layout: asIs(layout),
  zOrder,
  transitions: asIs(transitions),
  blur: px(12),
  portraitOpacity: 0.8,
  components: asIs({}),
  // The radius of grouped controls (a rounded Button, a Chip, a ButtonGroup): md, 2026-12-06, so a
  // rounded control looks rounded before an app sets a default of its own.
  defaults: asIs<ThemeDefaults>({ borderRadius: 'md' }),
})

/**
 * The parts of `baseTheme` that are not CSS values, as `defineTheme` records them from its `asIs`
 * marks: a style function is given them as they are. Read from the theme, so the marks are said once.
 */
export type BaseThemeModes = (typeof definedBaseTheme)['$modes']

/**
 * The structure of every theme, with no color: space, sizes, breakpoints, layout, typography, fonts,
 * radii, border widths, transitions, stacking order and `defaults` - what an app rarely changes.
 * `lightTheme` and `darkTheme` are it with neutral colors; an app sets its brand on one of them, or
 * builds every color itself with `createTheme(baseTheme, ...)`, which then asks for each color group.
 *
 * What is not a CSS value stays what it is (`asIs`, which `defineTheme` writes into the theme's
 * `$modes`): breakpoints, transitions, sizes, typography, layout, and `components` and
 * `defaults`, which an app's themes fill. Every other token is a CSS variable.
 */
export const baseTheme: ThemeStructure = definedBaseTheme

/**
 * The query helpers for `baseTheme`'s breakpoints, as plain functions. A theme with its own
 * breakpoints has the same helpers on `theme.breakpoints`.
 */
export const { up, down, only, between, not, containerQueries } = breakpoints
