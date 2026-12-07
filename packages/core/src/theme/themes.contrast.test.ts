import { describe, it, expect } from 'vitest'
import { contrastRatio } from '../utils/contrastRatio'
import { darkTheme } from './darkTheme'
import { lightTheme } from './lightTheme'
import type { ThemeShape } from './shape'

// WCAG 2.x AA: 4.5:1 for text (SC 1.4.3), 3:1 for a control's state and a focus line (SC 1.4.11).
const TEXT = 4.5
const NON_TEXT = 3
// No WCAG ratio: a neutral fill (a default Button or Chip) is told apart from the surface it sits on
// by its label, but it must not be that surface's own colour (decided 2026-12-06).
const FILL = 1.5

type Pair = { pair: string; foreground: string; background: string; min: number }

// The opaque surfaces text is set on: the page is `primary`, a card or a menu `paper`.
const surfaces = ['default', 'primary', 'secondary', 'paper', 'modal'] as const

// `background.secondary` is optional in the shape; a shipped theme must have every surface.
const surfaceColor = (theme: ThemeShape, surface: (typeof surfaces)[number]): string => {
  const color = theme.background[surface]
  if (color === undefined) throw new Error(`${theme.name} has no background.${surface}`)
  return color
}

/** Every pair of `theme` that WCAG holds to a ratio. */
const pairsOf = (theme: ThemeShape): Pair[] => {
  const { palette, text, border } = theme

  const onSurfaces = (name: string, foreground: string, min: number): Pair[] =>
    surfaces.map((surface) => ({
      pair: `${name} on background.${surface}`,
      foreground,
      background: surfaceColor(theme, surface),
      min,
    }))

  // A palette color's text sits on its main (a contained Button, a Chip, a Badge), on its dark (a
  // hovered Button, a selected TableRow) and on its light (a hovered TableRow).
  const paletteText: Pair[] = Object.entries(palette).flatMap(([color, entry]) =>
    (['main', 'light', 'dark'] as const).map((shade) => ({
      pair: `palette.${color}.contrastText on palette.${color}.${shade}`,
      foreground: entry.contrastText,
      background: entry[shade],
      min: TEXT,
    }))
  )

  const textOnSurfaces: Pair[] = (
    ['primary', 'secondary', 'error', 'success', 'info', 'warning'] as const
  ).flatMap((key) => onSurfaces(`text.${key}`, text[key], TEXT))

  // The focus ring and an active line (palette.primary.main), and border.primary.
  const focusAndActive: Pair[] = [
    ...onSurfaces('palette.primary.main', palette.primary.main, NON_TEXT),
    ...onSurfaces('border.primary', border.primary, NON_TEXT),
  ]

  // A checked Switch: a neutral one draws its track in text.secondary and its thumb in
  // palette.default.main; a colored one draws its track in palette[color].dark.
  const checkedSwitch: Pair[] = [
    ...onSurfaces('checked Switch track (neutral, text.secondary)', text.secondary, NON_TEXT),
    ...onSurfaces(
      'checked Switch track (primary, palette.primary.dark)',
      palette.primary.dark,
      NON_TEXT
    ),
    {
      pair: 'checked Switch thumb (neutral, palette.default.main) on its track (text.secondary)',
      foreground: palette.default.main,
      background: text.secondary,
      min: NON_TEXT,
    },
  ]

  // An unchecked Switch with no surface chosen: its track is the text colour at half strength
  // (`80` is 50% alpha), laid over each surface.
  const uncheckedSwitch: Pair[] = onSurfaces(
    'unchecked Switch track (text.primary at 50%)',
    `${text.primary}80`,
    NON_TEXT
  )

  // The neutral palette colour is a control's fill, never a surface's colour.
  const neutralFill: Pair[] = onSurfaces('palette.default.main', palette.default.main, FILL)

  return [
    ...paletteText,
    ...textOnSurfaces,
    ...focusAndActive,
    ...checkedSwitch,
    ...uncheckedSwitch,
    ...neutralFill,
  ]
}

describe.each([lightTheme, darkTheme])('$name theme contrast', (theme) => {
  it.each(pairsOf(theme))('$pair >= $min:1', ({ foreground, background, min }) => {
    expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(min)
  })

  // WCAG exempts disabled text, so it holds no ratio; it must still read as dimmer.
  it.each(surfaces)('text.disabled is dimmer than text.secondary on background.%s', (surface) => {
    const disabled = contrastRatio(theme.text.disabled, surfaceColor(theme, surface))
    expect(disabled).toBeLessThan(contrastRatio(theme.text.secondary, surfaceColor(theme, surface)))
    expect(disabled).toBeGreaterThan(1)
  })
})
