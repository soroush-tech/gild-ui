import type { Theme } from '../../react/src/theme/themes'

// A letter spacing is written in em on the web, and a phone has no em: the binding reads a length in
// points, so an em is taken as `EM_POINTS`, the default size of text.
const EM_POINTS = 16
const inPoints = (spacing: string) =>
  /\dem$/.test(spacing) ? `${Number.parseFloat(spacing) * EM_POINTS}px` : spacing

/** The theme as a phone reads it: the same, with its letter spacings in points instead of em. */
export const phoneTheme = (theme: Theme) => ({
  ...theme,
  letterSpacings: {
    ...theme.letterSpacings,
    ...Object.fromEntries(
      Object.entries(theme.letterSpacings).map(([name, spacing]) => [name, inPoints(spacing)])
    ),
  },
})
