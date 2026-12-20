import type { SharedTheme } from '@umber-style/core'
import type { StyleThemeModes, Theme } from '../theme/themes'

// The theme as a style function of a hybrid package reads it, written once for every framework that
// has a hybrid binding of the engine. On a phone the binding hands a style function the real theme with
// each length a number; on the web it hands the CSS variable of the token, which the engine's arithmetic
// (`multiply`, `add`, ...) turns into a `calc()`. So a style function types the lengths as numbers, the
// engine's own convention, and never builds a string from a token.

/**
 * The length scales a style function reads as numbers. `sizes` is not one: its presets name keys of
 * `space`, which are read as numbers there. `icon` is the side of an icon (and of what is drawn at its
 * size: a slider's thumb, a check box), which the engine's arithmetic halves. A list for the types only:
 * the theme's interfaces type these steps as `string`, any length an app writes, so `SharedTheme` maps
 * them by key; at run time the binding for phones turns what `px()` and `rem()` wrote into numbers
 * wherever it sits, with no list.
 */
export type HybridLengthScale =
  | 'space'
  | 'radii'
  | 'fontSizes'
  | 'borderWidths'
  | 'letterSpacings'
  | 'icon'

/**
 * The theme a style function of a hybrid package is given: the app's theme (`Theme`) as the engine's
 * `SharedTheme` types it, each step of the length scales a number and `auto` the keyword it is, and the
 * modes of the parts the engine never writes (`StyleThemeModes`).
 */
export type HybridTheme = SharedTheme<Theme, HybridLengthScale> & StyleThemeModes

// A letter spacing is written in em on the web, and a phone has no em: the binding reads a length in
// points, so an em is taken as `EM_POINTS`, the default size of text.
const EM_POINTS = 16
const inPoints = (spacing: string) =>
  /\dem$/.test(spacing) ? `${Number.parseFloat(spacing) * EM_POINTS}px` : spacing

/** The theme as a phone reads it: the same, with its letter spacings in points instead of em. */
export const toPhoneTheme = <T extends Theme>(theme: T): T => ({
  ...theme,
  letterSpacings: Object.fromEntries(
    Object.entries(theme.letterSpacings).map(([name, spacing]) => [name, inPoints(spacing)])
  ),
})

/**
 * A length of the web as a phone's points, for a style's `native` part or a size read from the real
 * theme (a font size as an icon's side): a `rem` (`'1.25rem'`) is 16 points, as the binding for phones
 * reads one; a `px` length or a number is its number.
 */
export const lengthInPoints = (length: string | number): number => {
  if (typeof length === 'number') return length
  return Number.parseFloat(length) * (length.endsWith('rem') ? EM_POINTS : 1)
}
