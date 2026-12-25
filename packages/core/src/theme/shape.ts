// `ThemeShape`: every token Gild UI knows, the shape a theme is built in. What builds a theme
// (`createTheme`, `defineThemes`, `lightTheme`, `darkTheme`) is typed by it, since the registered
// `Theme` is computed from the built themes. It is no name of `@gild-ui/core/theme`: an app writes
// `createTheme(lightTheme, ...)` and reads `Theme`. Our own packages reach it through
// `@gild-ui/core/internal` - a platform composes its shape on top of it
// (`interface ThemeShape extends CoreThemeShape { components?: ... }`), and a library adds a key of
// its own by declaration merging against that entry:
//
//   declare module '@gild-ui/core/internal' {
//     interface ThemeShape { syntax?: ThemeSyntax }
//   }

import type { BreakpointHelpers } from '../breakpoints'
import type {
  OpenScale,
  ThemeAvatarSizes,
  ThemeBackground,
  ThemeBorder,
  ThemeBorderWidths,
  ThemeBreakpoints,
  ThemeDefaults,
  ThemeFontWeights,
  ThemeFonts,
  ThemeIconSizes,
  ThemeLayout,
  ThemeLetterSpacings,
  ThemeLineHeights,
  ThemePalette,
  ThemeRadii,
  ThemeSelectionControl,
  ThemeShadow,
  ThemeSizes,
  ThemeSkeleton,
  ThemeSpace,
  ThemeText,
  ThemeTransitions,
  ThemeTypographyVariants,
  ThemeZOrder,
} from './types'

/**
 * Every token Gild UI knows: the shape a theme is built in. `Theme` is the app's registered theme,
 * or this shape when the app registers none.
 */
export interface ThemeShape {
  name: string
  /** Optional overrides for component default token/variant keys - see `ThemeDefaults`. */
  defaults?: OpenScale<ThemeDefaults>
  space: OpenScale<ThemeSpace>
  breakpoints: OpenScale<ThemeBreakpoints & BreakpointHelpers>
  layout: ThemeLayout
  border: OpenScale<ThemeBorder>
  text: OpenScale<ThemeText>
  background: OpenScale<ThemeBackground>
  typography: OpenScale<ThemeTypographyVariants>
  fonts: OpenScale<ThemeFonts>
  lineHeights: OpenScale<ThemeLineHeights>
  letterSpacings: OpenScale<ThemeLetterSpacings>
  /** Font sizes in px, written with `px()` (`px(12, 14, 16)`). A bare number still compiles: the engine gives it px on the web. */
  fontSizes: (number | string)[]
  radii: OpenScale<ThemeRadii>
  borderWidths: OpenScale<ThemeBorderWidths>
  avatar: OpenScale<ThemeAvatarSizes>
  icon: ThemeIconSizes
  skeleton: OpenScale<ThemeSkeleton>
  selectionControl: OpenScale<ThemeSelectionControl>
  shadow: OpenScale<ThemeShadow>
  sizes: { [K in keyof ThemeSizes]: OpenScale<ThemeSizes[K]> }
  colorScheme: 'light' | 'dark'
  blur: string
  logoFilter: string
  /** mix-blend-mode for the AboutHero portrait - screen on dark, multiply on light. */
  portraitBlend: string
  /** opacity for the AboutHero portrait. */
  portraitOpacity: number
  shadows: string[]
  fontWeights: OpenScale<ThemeFontWeights>
  palette: OpenScale<ThemePalette>
  zOrder: OpenScale<ThemeZOrder>
  transitions: ThemeTransitions
}

/**
 * The tokens that follow a theme's color scheme: its colors, and what is chosen with them (the scheme
 * itself, the shadows, the logo's filter and the portrait's blend). `baseTheme` has none of them;
 * `lightTheme` and `darkTheme` have all.
 */
export type ThemeColorKey =
  | 'colorScheme'
  | 'palette'
  | 'background'
  | 'text'
  | 'border'
  | 'skeleton'
  | 'selectionControl'
  | 'shadow'
  | 'shadows'
  | 'logoFilter'
  | 'portraitBlend'

/** The color tokens of a theme, every one: what a theme built on `baseTheme` must set in full. */
export type ThemeColors = Pick<ThemeShape, ThemeColorKey>

/** A theme without its colors: the shape of `baseTheme`, what an app rarely changes. */
export type ThemeStructure = Omit<ThemeShape, ThemeColorKey>
