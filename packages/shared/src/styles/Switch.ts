import { transition, transitions } from '@umber-style/motion'
import { alpha } from '@umber-style/core'
import { themeDefault } from '@gild-ui/core/theme'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type { SwitchColor, SwitchEdge, SwitchSize, SwitchVariant } from '../props/Switch'
import type { StyleTheme, Theme } from '../theme/themes'

export {
  selectionColorStyles as switchColorStyles,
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

// outside: thumb overflows track both vertically and horizontally by 2px.
// Translate = trackWidth - thumbSize + 2×overflow(2px)
//   sm: 34-20+4=18  md: 44-24+4=24  lg: 54-28+4=30
const OUTSIDE: Record<MeasuredSize, SwitchMetrics> = {
  sm: { trackWidth: 34, trackHeight: 14, thumb: 20, thumbStart: -2, translate: 18 },
  md: { trackWidth: 44, trackHeight: 18, thumb: 24, thumbStart: -2, translate: 24 },
  lg: { trackWidth: 54, trackHeight: 22, thumb: 28, thumbStart: -2, translate: 30 },
}

// inside: thumb contained within the track.
// Thumb = trackHeight - 2×startGap(2px). Translate = trackWidth - thumbSize - 2×startGap
//   sm: 36-16-4=16  md: 46-22-4=20  lg: 56-28-4=24
const INSIDE: Record<MeasuredSize, SwitchMetrics> = {
  sm: { trackWidth: 36, trackHeight: 20, thumb: 16, thumbStart: 2, translate: 16 },
  md: { trackWidth: 46, trackHeight: 26, thumb: 22, thumbStart: 2, translate: 20 },
  lg: { trackWidth: 56, trackHeight: 32, thumb: 28, thumbStart: 2, translate: 24 },
}

// Sizes added by theme augmentation have no metrics here - fall back to md.
const knownSize = (size: SwitchSize): MeasuredSize => (size === 'sm' || size === 'lg' ? size : 'md')

/** The measures of a switch of this size and variant; a size a theme adds takes `md`'s. */
export const switchMetrics = (
  size: SwitchSize,
  variant: SwitchVariant = 'outside'
): SwitchMetrics => (variant === 'outside' ? OUTSIDE : INSIDE)[knownSize(size)]

const px = (value: number) => `${value}px`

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

/**
 * The strength of the veil of `selectionControl.color` an unchecked track is drawn in: at 0.7 it stands
 * out from every surface of lightTheme and darkTheme at 3:1, as a control's boundary must, and their
 * thumb stands out from it at 3:1 (themes.contrast.test.ts of `@gild-ui/core`). Half strength, as the
 * text colour's veil was, reads at 2.2:1 on the light theme's surfaces in the group's grey.
 */
export const SWITCH_TRACK_VEIL = 0.7

/** The width, in pixels, of the edge of an unchecked track drawn in a surface of its own (`bg`). */
export const SWITCH_TRACK_EDGE = 1

/** What the colors of a switch read of a theme: of its shadow, the colour alone. */
export type SwitchTheme = Pick<
  Theme,
  'background' | 'palette' | 'selectionControl' | 'defaults'
> & {
  shadow: Pick<Theme['shadow'], 'color'>
}

/**
 * What a switch is checked in: its color's `dark` track, `main` thumb and `contrastText` marks - its own
 * `color`, else the theme's `defaults.neutralColor`. With neither, the selection controls' neutral
 * group, as a Checkbox and a Radio: a track of `selectionControl.color`, marked in `background.paper`
 * (the group's colour reads at 4.5:1 on every surface, so a surface reads on it), and a thumb of
 * `selectionControl.thumb`, marked in `shadow.color` - the thumb's own shadow, which a light thumb is
 * set against. The web's theme is CSS variables, one class for every theme, so a mark is a token, never
 * a colour chosen by measuring.
 */
const checkedColors = (theme: SwitchTheme, color: SwitchColor | undefined) => {
  const resolved = color ?? theme.defaults?.neutralColor
  if (resolved === undefined) {
    return {
      checkedTrack: theme.selectionControl.color,
      trackMark: theme.background.paper,
      checkedThumb: theme.selectionControl.thumb,
      checkedIcon: theme.shadow.color,
    }
  }
  const palette = theme.palette[resolved]
  return {
    checkedTrack: palette.dark,
    trackMark: palette.contrastText,
    checkedThumb: palette.main,
    checkedIcon: palette.contrastText,
  }
}

/**
 * The colors of a switch, for each platform to draw: the track off and on, the edge of a track off in a
 * surface of its own, the thumb off and on, the mark drawn on the track when on, and the marks of the
 * thumb. `translucent` makes the veil of an unchecked track: the engine's `alpha`, or a platform's own.
 */
export const switchColors = <Fill>(
  theme: SwitchTheme,
  color: SwitchColor | undefined,
  bg: keyof Theme['background'] | undefined,
  translucent: (color: string, opacity: number) => Fill
) => {
  // With no surface chosen (the prop, or the theme's default), an unchecked track is a veil of the
  // selection controls' neutral colour - not of the text colour, which a brand theme may tint. With a
  // surface chosen the track is that surface, which vanishes on the same surface: its edge is the veil.
  const veil = translucent(theme.selectionControl.color, SWITCH_TRACK_VEIL)
  const { checkedTrack, trackMark, checkedThumb, checkedIcon } = checkedColors(theme, color)
  return {
    track: bg ? theme.background[bg] : veil,
    trackEdge: bg ? veil : undefined,
    checkedTrack,
    trackMark,
    trackX: theme.palette.default.contrastText,
    thumb: theme.selectionControl.thumb,
    checkedThumb,
    icon: theme.palette.default.contrastText,
    checkedIcon,
  }
}

// ─── Track ────────────────────────────────────────────────────────────────────

export const switchTrackShouldForwardProp = createShouldForwardProp(['size', 'variant', 'bg'])

/** What the track's styles read. */
export interface SwitchTrackStyleProps {
  theme: StyleTheme
  size: SwitchSize
  variant?: SwitchVariant
  bg?: keyof Theme['background']
}

export const switchTrackStyles = ({
  theme,
  size,
  variant = 'outside',
  bg = theme.defaults?.bg,
}: SwitchTrackStyleProps) => {
  const veil = alpha(theme.selectionControl.color, SWITCH_TRACK_VEIL)
  const trackBg = bg ? theme.background[bg] : veil
  // A track in a surface of its own is ringed in the veil, inside its edge, which moves nothing.
  const edge = bg && { boxShadow: `inset 0 0 0 ${px(SWITCH_TRACK_EDGE)} ${veil}` }
  const metrics = switchMetrics(size, variant)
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
        borderRadius: '999px',
        backgroundColor: trackBg,
        ...edge,
        ...transition({ property: 'background-color', duration: 150, easing: 'ease' }),
      },
    }
  }

  // inside: track IS the full pill
  return {
    display: 'inline-block',
    position: 'relative' as const,
    flexShrink: 0,
    width: px(metrics.trackWidth),
    height: px(metrics.trackHeight),
    borderRadius: '999px',
    backgroundColor: trackBg,
    ...edge,
    ...transition({ property: 'background-color', duration: 300, easing: 'ease' }),
  }
}

// ─── Thumb ────────────────────────────────────────────────────────────────────

export const switchThumbShouldForwardProp = createShouldForwardProp(['size', 'variant'])

/** What the thumb's styles read. */
export interface SwitchThumbStyleProps {
  theme: StyleTheme
  size: SwitchSize
  variant?: SwitchVariant
}

export const switchThumbStyles = ({ size, variant = 'outside', theme }: SwitchThumbStyleProps) => {
  const metrics = switchMetrics(size, variant)
  const thumbSize = px(metrics.thumb)
  const duration = variant === 'inside' ? 300 : 150

  return {
    position: 'absolute' as const,
    top: '50%',
    left: px(metrics.thumbStart),
    transform: 'translateY(-50%)',
    width: thumbSize,
    height: thumbSize,
    borderRadius: '50%',
    backgroundColor: theme.selectionControl.thumb,
    boxShadow: `0px 2px 1px -1px ${alpha(theme.shadow.color, 0.2)},0px 1px 1px 0px ${alpha(theme.shadow.color, 0.14)},0px 1px 3px 0px ${alpha(theme.shadow.color, 0.12)}`,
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

// ─── Root ─────────────────────────────────────────────────────────────────────

/** What the root's styles read. */
export interface SwitchStyleProps {
  theme: StyleTheme
  color?: SwitchColor
  size: SwitchSize
  variant?: SwitchVariant
  disabled?: boolean
  edge?: SwitchEdge
}

export const switchShouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'size',
  'variant',
  'disabled',
  'edge',
])

export const switchBaseStyles = ({
  disabled,
  size,
  variant = 'outside',
  theme,
  color,
}: SwitchStyleProps) => {
  const focusRing = theme.palette[themeDefault(theme, 'color', 'primary')].main
  const colors = switchColors(theme, color, undefined, alpha)
  const thumbTranslate = px(switchMetrics(size, variant).translate)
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
            borderRadius: '999px',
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
            borderRadius: '999px',
          },
        }),
    '& input:checked ~ .sw-track .sw-thumb': {
      transform: `translateX(${thumbTranslate}) translateY(-50%)`,
      backgroundColor: colors.checkedThumb,
    },
    '& input:not(:checked) ~ .sw-track .sw-checked-icon': { display: 'none' },
    '& input:checked ~ .sw-track .sw-icon': { display: 'none' },
    '& .sw-track .sw-icon': { color: colors.icon, lineHeight: 0 },
    '& .sw-track .sw-checked-icon': { color: colors.checkedIcon, lineHeight: 0 },
    '& .sw-track .sw-track-check': {
      position: 'absolute' as const,
      left: '8px',
      top: '50%',
      transform: 'translateY(-50%)',
      lineHeight: 0,
      pointerEvents: 'none' as const,
      color: colors.trackMark,
    },
    '& .sw-track .sw-track-x': {
      position: 'absolute' as const,
      right: '8px',
      top: '50%',
      transform: 'translateY(-50%)',
      lineHeight: 0,
      pointerEvents: 'none' as const,
      color: colors.trackX,
    },
  }
}

export const switchEdgeStyles = ({ edge }: Pick<SwitchStyleProps, 'edge'>) => {
  if (!edge) return {}
  return {
    ...(edge === 'start' && { marginLeft: -8 }),
    ...(edge === 'end' && { marginRight: -8 }),
  }
}

/** Where the marks of a switch go: in the thumb for `'outside'`, on the track for `'inside'`; none unless `marked`. */
export const switchMarks = (marked: boolean, variant: SwitchVariant) => ({
  thumb: marked && variant === 'outside',
  track: marked && variant === 'inside',
})

/** The key a switch toggles on besides the Space of its native checkbox: Enter, as the ARIA switch pattern has. */
export const isSwitchToggleKey = (key: string) => key === 'Enter'
