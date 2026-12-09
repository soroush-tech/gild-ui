import type { StyleThemeModes, Theme } from '../theme/themes'

// The theme as a style function of a hybrid package reads it, written once for every framework that
// has a hybrid binding of the engine. On a phone the binding hands a style function the real theme with
// each length a number; on the web it hands the CSS variable of the token, which the engine's arithmetic
// (`multiply`, `add`, ...) turns into a `calc()`. So a style function types the lengths as numbers, the
// engine's own convention, and never builds a string from a token.

/**
 * The scales of a theme that hold lengths: the binding for phones reads a `px` or `rem` string under
 * these keys as a number (its `lengthKeys`). `letterSpacings` is added to the binding's own list:
 * `toPhoneTheme` writes its `em` in points first.
 */
export const HYBRID_LENGTH_KEYS = [
  'space',
  'sizes',
  'radii',
  'fontSizes',
  'borderWidths',
  'letterSpacings',
  'icon',
] as const

/**
 * The length scales a style function reads as numbers. `sizes` is not one: its presets name keys of
 * `space`, which are read as numbers there. `icon` is the side of an icon (and of what is drawn at its
 * size: a slider's thumb, a check box), which the engine's arithmetic halves.
 */
export type HybridLengthScale =
  | 'space'
  | 'radii'
  | 'fontSizes'
  | 'borderWidths'
  | 'letterSpacings'
  | 'icon'

/** A length scale as a style function reads it: each step a number, and `auto` the keyword it is. */
export type HybridLengths<Scale> = { [K in keyof Scale]: K extends 'auto' ? 'auto' : number }

/** A theme with its length scales as numbers (one theme of a union at a time). */
type HybridOf<T> = { [K in keyof T]: K extends HybridLengthScale ? HybridLengths<T[K]> : T[K] }

/**
 * The theme a style function of a hybrid package is given: the app's theme (`Theme`), with its length
 * scales typed as numbers, and the modes of the parts the engine never writes (`StyleThemeModes`).
 */
export type HybridTheme = HybridOf<Theme> & StyleThemeModes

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
 * A length of the web as a phone's points, for a style's `native` part: a `rem` (`'1.25rem'`) is 16
 * points, as the binding for phones reads one; a `px` length or a number is its number.
 */
export const lengthInPoints = (length: string | number): number => {
  if (typeof length === 'number') return length
  return Number.parseFloat(length) * (length.endsWith('rem') ? EM_POINTS : 1)
}
