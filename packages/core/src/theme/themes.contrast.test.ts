import { describe, it, expect } from 'vitest'
import { contrastRatio } from '../utils/contrastRatio'
import { darkTheme } from './darkTheme'
import { lightTheme } from './lightTheme'
import type { ThemeShape } from './shape'

// WCAG 2.x AA: 4.5:1 for text (SC 1.4.3), 3:1 for a control's state and a focus line (SC 1.4.11).
const TEXT = 4.5
const NON_TEXT = 3

type Pair = { pair: string; foreground: string; background: string; min: number }

/** `color` at `opacity` painted over `surface`, as the browser paints a tint: an opaque hex. */
const tint = (color: string, opacity: number, surface: string): string =>
  `#${[1, 3, 5]
    .map((at) => {
      const [top, bottom] = [color, surface].map((hex) =>
        Number.parseInt(hex.slice(at, at + 2), 16)
      )
      return Math.round(top * opacity + bottom * (1 - opacity))
        .toString(16)
        .padStart(2, '0')
    })
    .join('')}`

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

  // A checked Switch draws its track in palette[color].dark: the neutral one as any other.
  const checkedSwitch: Pair[] = (['default', 'primary'] as const).flatMap((color) =>
    onSurfaces(`checked Switch track (palette.${color}.dark)`, palette[color].dark, NON_TEXT)
  )

  // The thumb and the marks of a checked Switch with no color are drawn by `switchColors`, and held to
  // their ratios in its test (`@gild-ui/shared`).

  // The neutral color of Checkbox, Radio and Switch with no color set: a box's or a ring's line and
  // mark (3:1), and the label beside the control (4.5:1), on every surface.
  const controlColor: Pair[] = onSurfaces('control.color', theme.control.color, TEXT)

  // The track of a Switch that is off - a control's boundary - on every surface, and the thumb on it.
  const uncheckedSwitch: Pair[] = [
    ...onSurfaces('control.track', theme.control.track, NON_TEXT),
    {
      pair: 'control.thumb on control.track',
      foreground: theme.control.thumb,
      background: theme.control.track,
      min: NON_TEXT,
    },
  ]

  // The neutral palette colour is a text colour too - an outlined or a text Button, a MenuItem, the
  // value of a field, a selected Tab or ToggleButton, a filled Rating: on every surface, and on the 16%
  // tint of itself a selected row, tab or toggle is filled with.
  const neutralText: Pair[] = [
    ...onSurfaces('palette.default.main', palette.default.main, TEXT),
    ...surfaces.map((surface) => ({
      pair: `palette.default.main on its 16% tint over background.${surface}`,
      foreground: palette.default.main,
      background: tint(palette.default.main, 0.16, surfaceColor(theme, surface)),
      min: TEXT,
    })),
  ]

  return [
    ...paletteText,
    ...textOnSurfaces,
    ...focusAndActive,
    ...checkedSwitch,
    ...controlColor,
    ...uncheckedSwitch,
    ...neutralText,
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

// An unchecked track is told from a checked one by its tone as well as by where the thumb is: off is
// well apart from every neutral checked track - with no color (`control.color`), and in `default` and
// in `primary` (their `dark`), which are greys too. The veil of `control.color` it replaced came as
// close as 1.3:1 to them in the dark theme.
const DISTINCT = 1.9

describe.each([lightTheme, darkTheme])('the unchecked Switch of the $name theme', (theme) => {
  it.each([
    ['control.color', theme.control.color],
    ['palette.default.dark', theme.palette.default.dark],
    ['palette.primary.dark', theme.palette.primary.dark],
  ])(`draws a track at >= ${DISTINCT}:1 to a checked track in %s`, (_, checked) => {
    expect(contrastRatio(theme.control.track, checked)).toBeGreaterThanOrEqual(DISTINCT)
  })
})

// The neutral colour's text is the other theme's text - near-white on the light theme's dark grey,
// near-black on the dark theme's light grey - rather than pure white or black.
it("gives the neutral color the other theme's text, not pure white or black", () => {
  expect(lightTheme.palette.default.contrastText).toBe(darkTheme.text.primary)
  expect(darkTheme.palette.default.contrastText).toBe(lightTheme.text.primary)
})
