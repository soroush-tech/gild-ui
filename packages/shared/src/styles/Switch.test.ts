import { describe, expect, it } from 'vitest'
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
} from './Switch'

const theme = darkTheme as unknown as StyleTheme
const { palette, control } = darkTheme
// An unchecked track with no surface: the controls' own track colour.
const offTrack = control.track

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

  it('colors the track, the thumb and the marks: off from the controls, on from the palette', () => {
    expect(switchColors(theme, 'primary', undefined)).toEqual({
      track: offTrack,
      trackEdge: undefined,
      checkedTrack: palette.primary.dark,
      trackMark: palette.primary.contrastText,
      trackX: control.thumb,
      thumb: control.thumb,
      checkedThumb: palette.primary.light,
      icon: control.track,
      checkedIcon: palette.primary.contrastText,
    })
    // A fixed thumb or track stays as it is off, its mark too; with the track alone fixed, the thumb is
    // the color's main.
    expect(switchColors(theme, 'primary', undefined, { hasFixedThumb: true })).toMatchObject({
      checkedTrack: palette.primary.dark,
      checkedThumb: control.thumb,
      checkedIcon: control.track,
    })
    expect(switchColors(theme, 'primary', undefined, { hasFixedTrack: true })).toMatchObject({
      checkedTrack: control.track,
      trackMark: control.thumb,
      checkedThumb: palette.primary.main,
      checkedIcon: palette.primary.contrastText,
    })
    expect(switchColors(theme, 'default', 'paper')).toMatchObject({
      track: darkTheme.background.paper,
      trackEdge: offTrack,
      // On a surface, the cross is the track colour, which stands out from every surface.
      trackX: offTrack,
      checkedTrack: palette.default.dark,
      trackMark: palette.default.contrastText,
    })
  })

  it('draws an outside track as a pill behind a wrapper of the thumb height', () => {
    const track = switchTrackStyles({ theme, size: 'md' })
    expect(track).toMatchObject({ width: '44px', height: '24px' })
    expect(track['&::before']).toMatchObject({
      height: '18px',
      backgroundColor: offTrack,
    })
    expect(track['&::before']).not.toHaveProperty('boxShadow')
    const themed = createTheme(darkTheme, { defaults: { bg: 'paper' } }) as unknown as StyleTheme
    expect(switchTrackStyles({ theme: themed, size: 'md' })['&::before']).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      // The surface is ringed in the track colour, so it reads on the same surface.
      boxShadow: `inset 0 0 0 1px ${offTrack}`,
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
      boxShadow: `inset 0 0 0 1px ${offTrack}`,
    })
  })

  it('places the thumb at its start, in the thumb color', () => {
    expect(switchThumbStyles({ theme, size: 'md' })).toMatchObject({
      left: '-2px',
      width: '24px',
      backgroundColor: darkTheme.control.thumb,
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
      backgroundColor: palette.primary.light,
    })
    expect(outside['& input:checked ~ .sw-track::before']).toEqual({
      backgroundColor: palette.primary.dark,
      boxShadow: 'none',
    })
    const inside = switchBaseStyles({
      theme,
      size: 'md',
      variant: 'inside',
      disabled: true,
      color: 'default',
    })
    expect(inside).not.toHaveProperty('paddingLeft')
    expect(inside).toMatchObject({ cursor: 'not-allowed', opacity: 0.5 })
    expect(inside['& input:checked ~ .sw-track']).toEqual({
      backgroundColor: palette.default.dark,
      boxShadow: 'none',
    })
    expect(inside['& input:checked ~ .sw-track .sw-thumb']).toMatchObject({
      backgroundColor: palette.default.light,
    })
    const fixed = switchBaseStyles({
      theme,
      size: 'md',
      color: 'success',
      hasFixedThumb: true,
      hasFixedTrack: true,
    })
    expect(fixed['& input:checked ~ .sw-track::before']).toMatchObject({
      backgroundColor: control.track,
    })
    expect(fixed['& input:checked ~ .sw-track .sw-thumb']).toMatchObject({
      backgroundColor: control.thumb,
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

describe.each([lightTheme, darkTheme])('the contrast of a Switch in $name', (shipped) => {
  const surfaceOf = (surface: (typeof SURFACES)[number]) => shipped.background[surface]!

  it.each(SURFACES)(
    'draws an unchecked track that stands out from background.%s, and a thumb that stands out from it',
    (surface) => {
      const { track: off, thumb } = switchColors(shipped, 'primary', undefined)
      expect(off).toBe(shipped.control.track)
      expect(contrastRatio(off, surfaceOf(surface))).toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(thumb, off)).toBeGreaterThanOrEqual(NON_TEXT)
    }
  )

  it('marks a switch off: its thumb on the track and its cross, each in the other, at 3:1', () => {
    const { track, thumb, icon, trackX } = switchColors(shipped, 'primary', undefined)
    expect(contrastRatio(icon, thumb)).toBeGreaterThanOrEqual(NON_TEXT)
    expect(contrastRatio(trackX, track)).toBeGreaterThanOrEqual(NON_TEXT)
  })

  it.each(Object.keys(shipped.palette) as (keyof typeof shipped.palette)[])(
    'draws a switch on in %s: its marks at 4.5:1 on its track and thumb, its thumb at 3:1 on its track, its track at 3:1 on every surface',
    (color) => {
      const { checkedTrack, trackMark, checkedThumb, checkedIcon } = switchColors(
        shipped,
        color,
        undefined
      )
      expect(contrastRatio(trackMark, checkedTrack)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(checkedIcon, checkedThumb)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(checkedThumb, checkedTrack)).toBeGreaterThanOrEqual(NON_TEXT)
      for (const surface of SURFACES) {
        expect(contrastRatio(checkedTrack, surfaceOf(surface))).toBeGreaterThanOrEqual(NON_TEXT)
      }
    }
  )

  it.each(Object.keys(shipped.palette) as (keyof typeof shipped.palette)[])(
    'draws a fixed thumb on in %s at 3:1 on its track, its check at 3:1 on it',
    (color) => {
      const { checkedTrack, checkedThumb, checkedIcon } = switchColors(shipped, color, undefined, {
        hasFixedThumb: true,
      })
      expect(contrastRatio(checkedThumb, checkedTrack)).toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(checkedIcon, checkedThumb)).toBeGreaterThanOrEqual(NON_TEXT)
    }
  )

  it.each(SURFACES)(
    'edges an unchecked track in background.%s with a line that stands out from it',
    (surface) => {
      const { track, trackEdge } = switchColors(shipped, 'primary', surface)
      expect(track).toBe(surfaceOf(surface))
      expect(trackEdge).toBe(shipped.control.track)
      expect(contrastRatio(shipped.control.track, surfaceOf(surface))).toBeGreaterThanOrEqual(
        NON_TEXT
      )
    }
  )
})
