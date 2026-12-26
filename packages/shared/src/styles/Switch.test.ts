import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { createTheme, lightTheme } from '@gild-ui/core/theme'
import { contrastRatio } from '@gild-ui/core/utils'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  isSwitchToggleKey,
  switchBaseStyles,
  switchClasses,
  switchColors,
  switchEdgeStyles,
  switchMarks,
  switchMetrics,
  switchShouldForwardProp,
  switchThumbShouldForwardProp,
  switchThumbStyles,
  switchTrackShouldForwardProp,
  switchTrackStyles,
  SWITCH_TRACK_VEIL,
} from './Switch'

const theme = darkTheme as unknown as StyleTheme
const { palette, selectionControl } = darkTheme
// An unchecked track with no surface: the selection controls' neutral colour, veiled.
const veil = alpha(selectionControl.color, SWITCH_TRACK_VEIL)

describe('the styles of Switch', () => {
  it('measures each size and variant, an added size as md', () => {
    expect(switchMetrics('sm')).toEqual({
      trackWidth: 34,
      trackHeight: 14,
      thumb: 20,
      thumbStart: -2,
      translate: 18,
    })
    expect(switchMetrics('lg', 'inside')).toMatchObject({
      trackWidth: 56,
      thumb: 28,
      translate: 24,
    })
    expect(switchMetrics('xl' as 'md', 'inside')).toEqual(switchMetrics('md', 'inside'))
  })

  it('keeps its own props off the elements', () => {
    expect(switchShouldForwardProp('edge')).toBe(false)
    expect(switchShouldForwardProp('htmlFor')).toBe(true)
    expect(switchTrackShouldForwardProp('bg')).toBe(false)
    expect(switchThumbShouldForwardProp('variant')).toBe(false)
    expect(switchThumbShouldForwardProp('className')).toBe(true)
  })

  it('colors the track, the thumb and the marks; a neutral checked track is the label grey', () => {
    expect(switchColors(theme, 'primary', undefined, alpha)).toEqual({
      track: veil,
      trackEdge: undefined,
      checkedTrack: palette.primary.dark,
      trackMark: palette.primary.contrastText,
      trackX: palette.default.contrastText,
      thumb: darkTheme.selectionControl.thumb,
      checkedThumb: palette.primary.main,
      icon: palette.default.contrastText,
      checkedIcon: palette.primary.contrastText,
    })
    expect(switchColors(theme, 'default', 'paper', alpha)).toMatchObject({
      track: darkTheme.background.paper,
      trackEdge: veil,
      checkedTrack: palette.default.dark,
      trackMark: palette.default.contrastText,
    })
  })

  it("draws a switch with no color in the selection controls' group, unless the theme names one", () => {
    expect(switchColors(theme, undefined, undefined, alpha)).toMatchObject({
      checkedTrack: selectionControl.color,
      checkedThumb: selectionControl.thumb,
      // A surface on the group's grey, and the thumb's shadow colour on the thumb.
      trackMark: darkTheme.background.paper,
      checkedIcon: darkTheme.shadow.color,
    })
    const named = createTheme(darkTheme, { defaults: { neutralColor: 'secondary' } })
    expect(switchColors(named, undefined, undefined, alpha)).toMatchObject({
      checkedTrack: palette.secondary.dark,
      checkedThumb: palette.secondary.main,
    })
    // `default` is a palette color as any other.
    expect(switchColors(theme, 'default', undefined, alpha)).toMatchObject({
      checkedTrack: palette.default.dark,
      checkedThumb: palette.default.main,
    })
  })

  it('draws an outside track as a pill behind a wrapper of the thumb height', () => {
    const track = switchTrackStyles({ theme, size: 'md' })
    expect(track).toMatchObject({ width: '44px', height: '24px' })
    expect(track['&::before']).toMatchObject({
      height: '18px',
      backgroundColor: veil,
    })
    expect(track['&::before']).not.toHaveProperty('boxShadow')
    const themed = createTheme(darkTheme, { defaults: { bg: 'paper' } }) as unknown as StyleTheme
    expect(switchTrackStyles({ theme: themed, size: 'md' })['&::before']).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      // The surface is ringed in the veil, so it reads on the same surface.
      boxShadow: `inset 0 0 0 1px ${veil}`,
    })
  })

  it('draws an inside track as the pill itself', () => {
    expect(
      switchTrackStyles({ theme, size: 'sm', variant: 'inside', bg: 'default' })
    ).toMatchObject({
      width: '36px',
      height: '20px',
      borderRadius: '999px',
      backgroundColor: darkTheme.background.default,
      boxShadow: `inset 0 0 0 1px ${veil}`,
    })
  })

  it('places the thumb at its start, in the thumb color', () => {
    expect(switchThumbStyles({ theme, size: 'md' })).toMatchObject({
      left: '-2px',
      width: '24px',
      backgroundColor: darkTheme.selectionControl.thumb,
      transition: 'transform 150ms ease, background-color 150ms ease',
    })
    expect(switchThumbStyles({ theme, size: 'md', variant: 'inside' })).toMatchObject({
      left: '2px',
      width: '22px',
      transition: 'transform 300ms ease, background-color 300ms ease',
    })
  })

  it('moves and colors a checked thumb, and rings the focused track', () => {
    const outside = switchBaseStyles({ theme, size: 'md', color: 'primary' })
    expect(outside).toMatchObject({ paddingLeft: 8, cursor: 'pointer' })
    expect(outside['& input:checked ~ .sw-track .sw-thumb']).toEqual({
      transform: 'translateX(24px) translateY(-50%)',
      backgroundColor: palette.primary.main,
    })
    expect(outside['& input:checked ~ .sw-track::before']).toEqual({
      backgroundColor: palette.primary.dark,
      boxShadow: 'none',
    })
    const inside = switchBaseStyles({ theme, size: 'md', variant: 'inside', disabled: true })
    expect(inside).not.toHaveProperty('paddingLeft')
    expect(inside).toMatchObject({ cursor: 'not-allowed', opacity: 0.5 })
    // No color: the selection controls' neutral group, as a Checkbox and a Radio.
    expect(inside['& input:checked ~ .sw-track']).toEqual({
      backgroundColor: selectionControl.color,
      boxShadow: 'none',
    })
    expect(inside['& input:checked ~ .sw-track .sw-thumb']).toMatchObject({
      backgroundColor: selectionControl.thumb,
    })
    expect(inside['&:has(input:focus-visible) .sw-track']).toMatchObject({ borderRadius: '999px' })
    expect(switchClasses.track).toBe('sw-track')
  })

  it('pulls an edge switch to its edge', () => {
    expect(switchEdgeStyles({ edge: 'start' })).toEqual({ marginLeft: -8 })
    expect(switchEdgeStyles({ edge: 'end' })).toEqual({ marginRight: -8 })
    expect(switchEdgeStyles({ edge: false })).toEqual({})
  })

  it('puts the marks in the thumb outside and on the track inside, and toggles on Enter', () => {
    expect(switchMarks(true, 'outside')).toEqual({ thumb: true, track: false })
    expect(switchMarks(true, 'inside')).toEqual({ thumb: false, track: true })
    expect(switchMarks(false, 'inside')).toEqual({ thumb: false, track: false })
    expect(isSwitchToggleKey('Enter')).toBe(true)
    expect(isSwitchToggleKey(' ')).toBe(false)
  })
})

// WCAG 2.x AA, SC 1.4.11: a control's boundary and the marks of its state, 3:1 on what is next to them.
const NON_TEXT = 3
// The opaque surfaces a switch is set on.
const SURFACES = ['default', 'primary', 'secondary', 'paper', 'modal'] as const

/** `color` at `opacity` painted over `surface`, as the browser paints it: an opaque hex. */
const paint = ({ color, opacity }: { color: string; opacity: number }, surface: string) =>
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

describe.each([lightTheme, darkTheme])('the contrast of a Switch in $name', (shipped) => {
  const translucent = (color: string, opacity: number) => ({ color, opacity })
  const surfaceOf = (surface: (typeof SURFACES)[number]) => shipped.background[surface]!

  it.each(SURFACES)(
    'draws an unchecked track that stands out from background.%s, and a thumb that stands out from it',
    (surface) => {
      const { track, thumb } = switchColors(shipped, 'primary', undefined, translucent)
      const painted = paint(track as { color: string; opacity: number }, surfaceOf(surface))
      expect(contrastRatio(painted, surfaceOf(surface))).toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(thumb as string, painted)).toBeGreaterThanOrEqual(NON_TEXT)
    }
  )

  it('marks a switch checked with no color on its track and its thumb, at 4.5:1', () => {
    const { checkedTrack, trackMark, checkedThumb, checkedIcon } = switchColors(
      shipped,
      undefined,
      undefined,
      translucent
    )
    expect(contrastRatio(trackMark, checkedTrack)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(checkedIcon, checkedThumb)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(SURFACES)(
    'draws the checked track of a switch with no color at 3:1 on background.%s',
    (surface) => {
      const { checkedTrack } = switchColors(shipped, undefined, undefined, translucent)
      expect(contrastRatio(checkedTrack, surfaceOf(surface))).toBeGreaterThanOrEqual(NON_TEXT)
    }
  )

  it.each(SURFACES)(
    'edges an unchecked track in background.%s with a line that stands out from it',
    (surface) => {
      const { track, trackEdge } = switchColors(shipped, 'primary', surface, translucent)
      expect(track).toBe(surfaceOf(surface))
      const edge = paint(trackEdge as { color: string; opacity: number }, surfaceOf(surface))
      expect(contrastRatio(edge, surfaceOf(surface))).toBeGreaterThanOrEqual(NON_TEXT)
    }
  )
})
