import type { SharedTheme } from '@umber-style/core'
import type { StyleThemeModes, Theme } from '../theme/themes'

// The theme as a style function of a hybrid package reads it, written once for every framework that
// has a hybrid binding of the engine. On a phone the binding hands a style function the real theme with
// each length a number; on the web it hands the CSS variable of the token, which the engine's arithmetic
// (`multiply`, `add`, ...) turns into a `calc()`. So a style function types the lengths as numbers, the
// engine's own convention, and never builds a string from a token.

/**
 * The theme a style function of a hybrid package is given: the app's theme (`Theme`) as the engine's
 * `SharedTheme` types it, and the modes of the parts the engine never writes (`StyleThemeModes`). A
 * length written with `px()` or `rem()` is a number wherever it is (`icon` among them), each step of the
 * engine's length scales (`space`, `radii`, `fontSizes`, `borderWidths`) a number and `auto` the keyword
 * it is. A letter spacing in em stays its text, which a styled component on a phone reads against its own
 * font size, as the browser does; one in px is a number.
 */
export type HybridTheme = SharedTheme<Theme> & StyleThemeModes

// A phone's binding reads a length in `rem` as 16 points, the default size of text.
const REM_POINTS = 16

/**
 * A length of the web as a phone's points, for a style's `native` part or a size read from the real
 * theme (a font size as an icon's side): a `rem` (`'1.25rem'`) is 16 points, as the binding for phones
 * reads one; a `px` length or a number is its number.
 */
export const lengthInPoints = (length: string | number): number => {
  if (typeof length === 'number') return length
  return Number.parseFloat(length) * (length.endsWith('rem') ? REM_POINTS : 1)
}
