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

  // Checked, a Checkbox and a Radio are drawn in their palette color's `main` and a Switch's track in
  // its `dark`, on every surface; the `contrastText` on them (a check, a mark) is held above.
  const checkedControl: Pair[] = Object.entries(palette).flatMap(([color, entry]) => [
    ...onSurfaces(`checked control (palette.${color}.main)`, entry.main, NON_TEXT),
    ...onSurfaces(`checked Switch track (palette.${color}.dark)`, entry.dark, NON_TEXT),
  ])

  // Checked, a Switch's thumb is its palette color's `light` on its `dark` track.
  const checkedThumb: Pair[] = Object.entries(palette).map(([color, entry]) => ({
    pair: `checked Switch thumb (palette.${color}.light) on its track (palette.${color}.dark)`,
    foreground: entry.light,
    background: entry.dark,
    min: NON_TEXT,
  }))

  // Off or unchecked, whatever their color: the track of a Switch and the line of a Checkbox's box and
  // a Radio's ring - a control's boundary - on every surface, and the thumb on the track.
  const uncheckedSwitch: Pair[] = [
    ...onSurfaces('control.track', theme.control.track, NON_TEXT),
    {
      pair: 'control.thumb on control.track',
      foreground: theme.control.thumb,
      background: theme.control.track,
      min: NON_TEXT,
    },
  ]

  // A form input is drawn on `control.paper`: its value in its palette color's `main` (or a text color),
  // its border at rest in the `light` and in error the error `main`, its focus ring in `main`.
  const onPaper = (name: string, foreground: string, min: number): Pair => ({
    pair: `${name} on control.paper`,
    foreground,
    background: theme.control.paper,
    min,
  })
  const inputOnPaper: Pair[] = [
    ...Object.entries(palette).flatMap(([color, entry]) => [
      onPaper(`input text (palette.${color}.main)`, entry.main, TEXT),
      onPaper(`input border (palette.${color}.light)`, entry.light, NON_TEXT),
      onPaper(`input focus ring (palette.${color}.main)`, entry.main, NON_TEXT),
    ]),
    onPaper('input text (text.primary)', text.primary, TEXT),
    onPaper('input text (text.secondary)', text.secondary, TEXT),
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
    ...checkedControl,
    ...checkedThumb,
    ...uncheckedSwitch,
    ...inputOnPaper,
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

// In the light theme an unchecked track is told from a checked one by its tone as well as by where the
// thumb is: off is well apart from the neutral checked tracks, `default` and `primary` (their `dark`),
// which are greys too. The dark theme holds no such rule: its checked tracks are mid tones, and an
// unchecked track as far from them is a light grey whose thumb, dark on it, vanished on the dark paper;
// there off and on are told apart by the thumb's place and colour (white off, the palette's `light` on).
const DISTINCT = 1.9

describe.each([lightTheme])('the unchecked Switch of the $name theme', (theme) => {
  it.each([
    ['palette.default.dark', theme.palette.default.dark],
    ['palette.primary.dark', theme.palette.primary.dark],
  ])(`draws a track at >= ${DISTINCT}:1 to a checked track in %s`, (_, checked) => {
    expect(contrastRatio(theme.control.track, checked)).toBeGreaterThanOrEqual(DISTINCT)
  })
})

// The form inputs sit on the theme's paper.
it.each([lightTheme, darkTheme])('gives the form inputs of the $name theme its paper', (theme) => {
  expect(theme.control.paper).toBe(theme.background.paper)
})

// A thumb that is off never vanishes: it stands out at 3:1 from the paper (the controls' and the
// theme's), or else from its track, which carries it (the light theme's light grey thumb, with its
// shadow, on its grey track).
describe.each([lightTheme, darkTheme])('the unchecked thumb of the $name theme', (theme) => {
  it(`stands out at >= ${NON_TEXT}:1 from the paper, or from its track`, () => {
    const { thumb, track, paper } = theme.control
    const onPaper = Math.min(
      contrastRatio(thumb, paper),
      contrastRatio(thumb, surfaceColor(theme, 'paper'))
    )
    expect(Math.max(onPaper, contrastRatio(thumb, track))).toBeGreaterThanOrEqual(NON_TEXT)
  })
})

// The neutral colour's text is the other theme's text - near-white on the light theme's dark grey,
// near-black on the dark theme's light grey - rather than pure white or black.
it("gives the neutral color the other theme's text, not pure white or black", () => {
  expect(lightTheme.palette.default.contrastText).toBe(darkTheme.text.primary)
  expect(darkTheme.palette.default.contrastText).toBe(lightTheme.text.primary)
})
