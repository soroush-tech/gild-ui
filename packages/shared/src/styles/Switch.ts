import { transition, transitions } from '@umber-style/motion'
import { themeDefault } from '@gild-ui/core/theme'
import { controlThumbShadow } from './controlThumb'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type { TabsDirection } from './Tabs'
import type {
  SwitchColor,
  SwitchEdge,
  SwitchShape,
  SwitchSize,
  SwitchVariant,
} from '../props/Switch'
import type { StyleTheme, Theme } from '../theme/themes'

export {
  selectionInputStyles as switchInputStyles,
  selectionLabelShouldForwardProp as switchLabelShouldForwardProp,
  selectionLabelStyles as switchLabelStyles,
} from './selectionControl'

// ─── Size metrics ─────────────────────────────────────────────────────────────

/** The measures of a switch, in pixels: its track, its thumb, where the thumb starts and how far it moves. */
export interface SwitchMetrics {
  trackWidth: number
  trackHeight: number
  thumb: number
  thumbStart: number
  translate: number
}

/** The sizes a switch has metrics for. */
type MeasuredSize = 'sm' | 'md' | 'lg'

// outside: thumb overflows track both vertically and horizontally by 2px. The thumb is as tall as an
// inside track (18, 22, 24); the track keeps the ratios to the thumb it had with the 20, 24 and 28px
// thumbs (34×14, 44×18, 54×22), rounded to whole pixels and to even heights, so the thumb centres on a
// whole pixel:
//   sm: 18 × 34/20 = 30.6 → 30, 18 × 14/20 = 12.6 → 12
//   md: 22 × 44/24 = 40.3 → 40, 22 × 18/24 = 16.5 → 16
//   lg: 24 × 54/28 = 46.3 → 46, 24 × 22/28 = 18.9 → 18
// Translate = trackWidth - thumbSize + 2×overflow(2px)
//   sm: 30-18+4=16  md: 40-22+4=22  lg: 46-24+4=26
const OUTSIDE: Record<MeasuredSize, SwitchMetrics> = {
  sm: { trackWidth: 30, trackHeight: 12, thumb: 18, thumbStart: -2, translate: 16 },
  md: { trackWidth: 40, trackHeight: 16, thumb: 22, thumbStart: -2, translate: 22 },
  lg: { trackWidth: 46, trackHeight: 18, thumb: 24, thumbStart: -2, translate: 26 },
}

// inside: thumb contained within the track, 2px from its edge, and travelling exactly its own width.
//   trackHeight                           sm: 18          md: 22          lg: 24
//   thumb      = trackHeight - 2×gap(2px) sm: 14          md: 18          lg: 20
//   trackWidth = 2×thumb + 2×gap          sm: 32          md: 40          lg: 44
//   translate  = trackWidth - thumb - 4   sm: 14          md: 18          lg: 20   (= thumb)

/** The height of an inside track, by size. */
const INSIDE_HEIGHT: Record<MeasuredSize, number> = { sm: 18, md: 22, lg: 24 }

// The gap between an inside thumb and the edge of its track.
const GAP = 2

const inside = (size: MeasuredSize): SwitchMetrics => {
  const height = INSIDE_HEIGHT[size]
  const thumb = height - 2 * GAP
  const trackWidth = 2 * thumb + 2 * GAP
  return {
    trackWidth,
    trackHeight: height,
    thumb,
    thumbStart: GAP,
    translate: trackWidth - thumb - 2 * GAP,
  }
}

const INSIDE: Record<MeasuredSize, SwitchMetrics> = {
  sm: inside('sm'),
  md: inside('md'),
  lg: inside('lg'),
}

// Sizes added by theme augmentation have no metrics here - fall back to md.
const knownSize = (size: SwitchSize): MeasuredSize => (size === 'sm' || size === 'lg' ? size : 'md')

/** The measures of a switch of this size and variant; a size a theme adds takes `md`'s. */
export const switchMetrics = (
  size: SwitchSize,
  variant: SwitchVariant = 'outside'
): SwitchMetrics => (variant === 'outside' ? OUTSIDE : INSIDE)[knownSize(size)]

const px = (value: number) => `${value}px`

// ─── Corners ──────────────────────────────────────────────────────────────────

// A rounded switch takes the theme's radius, as a Button and a Chip do, kept 2px under half of each side,
// so a small track still reads as no pill and a small thumb as no circle. Inside, the thumb's corner is the
// track's less the gap, concentric, and 1px at least.
//   cap = side / 2 - 2px      inside track sm: 7  md: 9  lg: 10    outside track sm: 4  md: 6  lg: 7
//                             outside thumb sm: 7  md: 9  lg: 10
//   at the base theme's md (8px): inside track 7 / 8 / 8, thumb 5 / 6 / 6; outside track 4 / 6 / 7,
//   thumb 7 / 8 / 8.
const ROUNDED_INSET = 2
const capOf = (side: number) => side / 2 - ROUNDED_INSET

/** The radius a rounded switch takes: the theme's `defaults.borderRadius`, else `md`. */
export const switchRadius = (theme: Pick<StyleTheme, 'radii' | 'defaults'>) =>
  theme.radii[themeDefault(theme, 'borderRadius', 'md')]

/**
 * The corners of a rounded switch in pixels, for a phone, from the theme's radius as a number: the track's
 * and the thumb's.
 */
export const switchRoundedCorners = (
  radius: number,
  { trackHeight, thumb, thumbStart }: SwitchMetrics,
  variant: SwitchVariant
) => {
  const track = Math.min(radius, capOf(trackHeight))
  return {
    track,
    thumb: variant === 'inside' ? Math.max(1, track - thumbStart) : Math.min(radius, capOf(thumb)),
  }
}

/**
 * The corners of a switch on the web: a pill and a circle, or a rounded switch's, from the theme's radius
 * (a CSS variable) by `min()` and `max()`.
 */
export const switchCorners = (
  radius: string,
  { trackHeight, thumb, thumbStart }: SwitchMetrics,
  variant: SwitchVariant,
  shape: SwitchShape = 'pill'
) => {
  if (shape === 'pill') return { track: '999px', thumb: '50%' }
  const track = `min(${radius}, ${px(capOf(trackHeight))})`
  return {
    track,
    thumb:
      variant === 'inside'
        ? `max(1px, calc(${track} - ${px(thumbStart)}))`
        : `min(${radius}, ${px(capOf(thumb))})`,
  }
}

// ─── Classes ──────────────────────────────────────────────────────────────────

/** The classes the root's styles find the parts of a switch by. */
export const switchClasses = {
  track: 'sw-track',
  thumb: 'sw-thumb',
  icon: 'sw-icon',
  checkedIcon: 'sw-checked-icon',
  trackCheck: 'sw-track-check',
  trackX: 'sw-track-x',
} as const

// ─── Colors ───────────────────────────────────────────────────────────────────

/** The width, in pixels, of the edge of an unchecked track drawn in a surface of its own (`bg`). */
export const SWITCH_TRACK_EDGE = 1

/** What the colors of a switch read of a theme. */
export type SwitchTheme = Pick<Theme, 'background' | 'palette' | 'control'>

/** What a switch keeps as it is off when it is on: its thumb, its track, or both. */
export interface SwitchFixed {
  hasFixedThumb?: boolean
  hasFixedTrack?: boolean
}

/**
 * The colors of a switch, for each platform to draw: the track off and on, the edge of a track off in a
 * surface of its own, the thumb off and on, the mark drawn on the track when on, and the marks of the
 * thumb. Off, whatever its color, a switch is the controls' `track` and `thumb`, each marked in the
 * other (held at 3:1 on each other, and the `track` on every surface). On, it is its palette color: a
 * `dark` track and a `light` thumb, each marked in `contrastText`, which the palette holds at 4.5:1 on
 * both. `hasFixedThumb` keeps the thumb and its mark as they are off, `hasFixedTrack` the track (the
 * controls' `track`, marked in the controls' `thumb`); with the track alone kept, the thumb is the
 * color's `main`, which shows the colour on the controls' track, its mark in `contrastText`.
 */
/** A checked thumb: kept as it is off, the color's `main` on a kept track, else its `light`. */
const checkedThumbOf = (
  hasFixedThumb: boolean,
  hasFixedTrack: boolean,
  thumb: string,
  main: string,
  light: string
) => {
  if (hasFixedThumb) return thumb
  return hasFixedTrack ? main : light
}

export const switchColors = (
  theme: SwitchTheme,
  color: SwitchColor,
  bg: keyof Theme['background'] | undefined,
  { hasFixedThumb = false, hasFixedTrack = false }: SwitchFixed = {}
) => {
  const { main, light, dark, contrastText } = theme.palette[color]
  // With no surface chosen (the prop, or the theme's default), an unchecked track is the controls'
  // `track` - not the text colour, which a brand theme may tint. With a surface chosen the track is that
  // surface, which vanishes on the same surface: its edge is the `track`.
  return {
    track: bg ? theme.background[bg] : theme.control.track,
    trackEdge: bg ? theme.control.track : undefined,
    checkedTrack: hasFixedTrack ? theme.control.track : dark,
    trackMark: hasFixedTrack ? theme.control.thumb : contrastText,
    // The cross on a track off: the thumb's colour on the `track`, the `track` on a surface.
    trackX: bg ? theme.control.track : theme.control.thumb,
    thumb: theme.control.thumb,
    checkedThumb: checkedThumbOf(hasFixedThumb, hasFixedTrack, theme.control.thumb, main, light),
    icon: theme.control.track,
    checkedIcon: hasFixedThumb ? theme.control.track : contrastText,
  }
}

// ─── Track ────────────────────────────────────────────────────────────────────

export const switchTrackShouldForwardProp = createShouldForwardProp([
  'size',
  'variant',
  'shape',
  'bg',
])

/** What the track's styles read. */
export interface SwitchTrackStyleProps {
  theme: StyleTheme
  size: SwitchSize
  variant?: SwitchVariant
  shape?: SwitchShape
  bg?: keyof Theme['background']
}

export const switchTrackStyles = ({
  theme,
  size,
  variant = 'outside',
  shape,
  bg = theme.defaults?.bg,
}: SwitchTrackStyleProps) => {
  const trackBg = bg ? theme.background[bg] : theme.control.track
  // A track in a surface of its own is ringed in the `track`, inside its edge, which moves nothing.
  const edge = bg && { boxShadow: `inset 0 0 0 ${px(SWITCH_TRACK_EDGE)} ${theme.control.track}` }
  const metrics = switchMetrics(size, variant)
  const corners = switchCorners(switchRadius(theme), metrics, variant, shape)
  if (variant === 'outside') {
    // Track element is a wrapper (height = thumbSize).
    // The visual pill lives in ::before (height = trackHeight, centered).
    return {
      display: 'inline-block',
      position: 'relative' as const,
      flexShrink: 0,
      width: px(metrics.trackWidth),
      height: px(metrics.thumb),
      '&::before': {
        content: '""',
        position: 'absolute' as const,
        top: '50%',
        left: 0,
        right: 0,
        height: px(metrics.trackHeight),
        transform: 'translateY(-50%)',
        borderRadius: corners.track,
        backgroundColor: trackBg,
        ...edge,
        ...transition({ property: 'background-color', duration: 150, easing: 'ease' }),
      },
    }
  }

  // inside: track IS the full pill, or a square switch's rounded rectangle
  return {
    display: 'inline-block',
    position: 'relative' as const,
    flexShrink: 0,
    width: px(metrics.trackWidth),
    height: px(metrics.trackHeight),
    borderRadius: corners.track,
    backgroundColor: trackBg,
    ...edge,
    ...transition({ property: 'background-color', duration: 300, easing: 'ease' }),
  }
}

// ─── Thumb ────────────────────────────────────────────────────────────────────

export const switchThumbShouldForwardProp = createShouldForwardProp(['size', 'variant', 'shape'])

/** What the thumb's styles read. */
export interface SwitchThumbStyleProps {
  theme: StyleTheme
  size: SwitchSize
  variant?: SwitchVariant
  shape?: SwitchShape
}

export const switchThumbStyles = ({
  size,
  variant = 'outside',
  shape,
  theme,
}: SwitchThumbStyleProps) => {
  const metrics = switchMetrics(size, variant)
  const thumbSize = px(metrics.thumb)
  const duration = variant === 'inside' ? 300 : 150

  return {
    position: 'absolute' as const,
    top: '50%',
    // From the start edge, which right to left is the right.
    insetInlineStart: px(metrics.thumbStart),
    transform: 'translateY(-50%)',
    width: thumbSize,
    height: thumbSize,
    borderRadius: switchCorners(switchRadius(theme), metrics, variant, shape).thumb,
    backgroundColor: theme.control.thumb,
    boxShadow: controlThumbShadow(theme),
    ...transitions([
      transition({ property: 'transform', duration, easing: 'ease' }),
      transition({ property: 'background-color', duration, easing: 'ease' }),
    ]),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    fontSize: thumbSize,
    lineHeight: 1,
    zIndex: 1,
  }
}

/** The box of a mark of an inside track: the half the thumb leaves, the mark centred in it. */
const trackMarkBox = ({ thumb }: SwitchMetrics) => ({
  position: 'absolute' as const,
  top: 0,
  bottom: 0,
  width: px(thumb),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: px(thumb),
  lineHeight: 0,
  pointerEvents: 'none' as const,
})

// ─── Root ─────────────────────────────────────────────────────────────────────

/** What the root's styles read. */
export interface SwitchStyleProps extends SwitchFixed {
  theme: StyleTheme
  color: SwitchColor
  size: SwitchSize
  variant?: SwitchVariant
  shape?: SwitchShape
  disabled?: boolean
  edge?: SwitchEdge
}

export const switchShouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'hasFixedThumb',
  'hasFixedTrack',
  'size',
  'variant',
  'shape',
  'disabled',
  'edge',
])

export const switchBaseStyles = ({
  disabled,
  size,
  variant = 'outside',
  shape,
  theme,
  color,
  hasFixedThumb,
  hasFixedTrack,
}: SwitchStyleProps) => {
  const focusRing = theme.palette[themeDefault(theme, 'color', 'primary')].main
  const colors = switchColors(theme, color, undefined, { hasFixedThumb, hasFixedTrack })
  const metrics = switchMetrics(size, variant)
  // The focus ring follows the track's corner.
  const ringCorner = switchCorners(switchRadius(theme), metrics, variant, shape).track
  const gap = theme?.space?.[1]

  return {
    display: 'inline-flex',
    alignItems: 'center',
    position: 'relative' as const,
    cursor: disabled ? 'not-allowed' : 'pointer',
    gap,
    userSelect: 'none' as const,
    ...(variant === 'outside' && {
      paddingTop: 4,
      paddingBottom: 4,
      paddingLeft: 8,
      paddingRight: 8,
    }),
    ...(disabled && { opacity: 0.5 }),
    ...(variant === 'outside'
      ? {
          // A checked track is its colour alone: the edge of an unchecked one in a surface goes.
          '& input:checked ~ .sw-track::before': {
            backgroundColor: colors.checkedTrack,
            boxShadow: 'none',
          },
          '&:has(input:focus-visible) .sw-track::before': {
            outline: `2px solid ${focusRing}`,
            outlineOffset: '2px',
            borderRadius: ringCorner,
          },
        }
      : {
          '& input:checked ~ .sw-track': {
            backgroundColor: colors.checkedTrack,
            boxShadow: 'none',
          },
          '&:has(input:focus-visible) .sw-track': {
            outline: `2px solid ${focusRing}`,
            outlineOffset: '2px',
            borderRadius: ringCorner,
          },
        }),
    '& input:checked ~ .sw-track .sw-thumb': { backgroundColor: colors.checkedThumb },
    '& input:not(:checked) ~ .sw-track .sw-checked-icon': { display: 'none' },
    '& input:checked ~ .sw-track .sw-icon': { display: 'none' },
    '& .sw-track .sw-icon': { color: colors.icon, lineHeight: 0 },
    '& .sw-track .sw-checked-icon': { color: colors.checkedIcon, lineHeight: 0 },
    // The marks of an inside track, each centred in the half the thumb leaves, a thumb wide, and as big
    // as a mark in the thumb (0.6em of the thumb's side).
    '& .sw-track .sw-track-check': {
      ...trackMarkBox(metrics),
      insetInlineStart: px(metrics.thumbStart),
      color: colors.trackMark,
    },
    '& .sw-track .sw-track-x': {
      ...trackMarkBox(metrics),
      insetInlineEnd: px(metrics.thumbStart),
      color: colors.trackX,
    },
  }
}

/**
 * The move of a checked thumb, toward the end of its track: right left to right, left right to left. A
 * transform's x is not logical, so the engine's `dir()`, which each platform passes in, writes it for
 * each direction.
 */
export const switchCheckedThumbStyles =
  ({ dir }: Pick<TabsDirection, 'dir'>) =>
  ({ size, variant = 'outside' }: Pick<SwitchStyleProps, 'size' | 'variant'>) => {
    const translate = px(switchMetrics(size, variant).translate)
    return {
      '& input:checked ~ .sw-track .sw-thumb': {
        transform: dir({
          ltr: `translateX(${translate}) translateY(-50%)`,
          rtl: `translateX(-${translate}) translateY(-50%)`,
        }),
      },
    }
  }

export const switchEdgeStyles = ({ edge }: Pick<SwitchStyleProps, 'edge'>) => {
  if (!edge) return {}
  return {
    // The side its padding is pulled back on follows the direction: start is the right right to left.
    ...(edge === 'start' && { marginInlineStart: -8 }),
    ...(edge === 'end' && { marginInlineEnd: -8 }),
  }
}

/** Where the marks of a switch go: in the thumb for `'outside'`, on the track for `'inside'`; none unless `marked`. */
export const switchMarks = (marked: boolean, variant: SwitchVariant) => ({
  thumb: marked && variant === 'outside',
  track: marked && variant === 'inside',
})

/** The key a switch toggles on besides the Space of its native checkbox: Enter, as the ARIA switch pattern has. */
export const isSwitchToggleKey = (key: string) => key === 'Enter'
