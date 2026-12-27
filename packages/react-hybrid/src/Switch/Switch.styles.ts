import { dir } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import type {
  SwitchColor,
  SwitchEdge,
  SwitchShape,
  SwitchSize,
  SwitchVariant,
} from '@gild-ui/shared/props/Switch'
import {
  SWITCH_TRACK_EDGE,
  switchColors,
  switchCorners,
  switchMetrics,
  switchRoundedCorners,
  type SwitchFixed,
  type SwitchMetrics,
} from '@gild-ui/shared/styles/Switch'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { controlThumbShadowStyle } from '../base/elevation'
import {
  transition,
  transitions,
  type SharedStyleFunction,
  type StyleTheme,
} from '../engine/styleEngine'

// The styles of Switch. Its thumb sits at the start of its track. On the web the hidden input's state
// draws it, by the root's selectors: the thumb moves along with a transform (turned around right to
// left), the track or its pill takes the checked color, a transition eases both, and the keyboard's ring
// goes round the pill. On a phone the component's state draws it: the track lays the thumb out at its
// end, with no transform (the platform animates the change of the thumb's frame, `Switch.tsx`), and the
// parts take the checked colors, faded over the web's time.

/** What the parts of a switch read to draw it: its resolved props and its state. */
export interface SwitchPartProps extends SwitchFixed {
  size: SwitchSize
  variant: SwitchVariant
  shape?: SwitchShape
  color: SwitchColor
  bg?: keyof Theme['background']
  isChecked: boolean
}

/** What the root's styles read. */
export interface SwitchRootStyleProps extends SwitchFixed {
  color: SwitchColor
  size: SwitchSize
  variant: SwitchVariant
  shape?: SwitchShape
  disabled?: boolean
  edge?: SwitchEdge
}

type PartStyle = SharedStyleFunction<StyleTheme, SwitchPartProps>
type RootStyle = SharedStyleFunction<StyleTheme, SwitchRootStyleProps>

/** The colors of a switch - off, the controls' group; on, its palette color - on its surface or the theme's. */
export const switchColorsOf = (
  theme: StyleTheme,
  color: SwitchColor,
  bg: keyof Theme['background'] | undefined,
  fixed: SwitchFixed
) => switchColors(theme, color, bg ?? theme.defaults?.bg, fixed)

const hidden = { display: 'none' } as const

/**
 * The edge of an unchecked track in a surface of its own (`trackEdge`), so it reads on the same surface:
 * a ring inside it on the web, which moves nothing; a border on a phone, in the checked colour once
 * checked, so the thumb stays where it is. None with no surface chosen.
 */
const trackEdge = (colors: ReturnType<typeof switchColorsOf>, isChecked: boolean) =>
  colors.trackEdge === undefined
    ? {}
    : {
        web: { boxShadow: `inset 0 0 0 ${SWITCH_TRACK_EDGE}px ${colors.trackEdge}` },
        native: {
          borderWidth: SWITCH_TRACK_EDGE,
          borderColor: isChecked ? colors.checkedTrack : colors.trackEdge,
        },
      }

/** The checked track of the web: its colour, and no edge. */
const checkedTrackOf = (colors: ReturnType<typeof switchColorsOf>) => ({
  backgroundColor: colors.checkedTrack,
  boxShadow: 'none',
})

/**
 * The corners of a switch's track and thumb: a pill and a circle, or a rounded switch's, from the theme's
 * radius - the pixels a phone draws, and the CSS the web draws (`min()` of the theme's variable).
 */
const cornersOf = (
  theme: StyleTheme,
  metrics: SwitchMetrics,
  variant: SwitchVariant,
  shape: SwitchShape = 'pill'
) => {
  if (shape === 'pill') return { track: 9999, thumb: 9999, web: undefined }
  const radius = theme.radii[themeDefault(theme, 'borderRadius', 'md')]
  const phone = switchRoundedCorners(Number.parseFloat(String(radius)), metrics, variant)
  return { ...phone, web: switchCorners(String(radius), metrics, variant, shape) }
}

/** The keyboard's ring of the web, round the track's corner. */
const ring = (theme: StyleTheme, corner: number | string = 999) => ({
  outlineWidth: 2,
  outlineStyle: 'solid' as const,
  outlineColor: theme.palette[themeDefault(theme, 'color', 'primary')].main,
  outlineOffset: 2,
  borderRadius: corner,
})

/**
 * The root: the track and the label in a row, room round an outside track, pulled to its start or its
 * end by `edge`, dimmed when disabled. The web's selectors draw the input's state.
 */
export const switchRootStyles: RootStyle = ({
  theme,
  color,
  size,
  variant,
  shape,
  disabled,
  edge,
  hasFixedThumb,
  hasFixedTrack,
}) => {
  const colors = switchColorsOf(theme, color, undefined, { hasFixedThumb, hasFixedTrack })
  const metrics = switchMetrics(size, variant)
  const { translate } = metrics
  const corners = cornersOf(theme, metrics, variant, shape)
  const trackRadius = corners.web?.track ?? corners.track
  return {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    gap: theme.space[1],
    userSelect: 'none',
    ...(variant === 'outside' && {
      paddingTop: 4,
      paddingBottom: 4,
      paddingLeft: 8,
      paddingRight: 8,
    }),
    ...(edge === 'start' && { marginInlineStart: -8 }),
    ...(edge === 'end' && { marginInlineEnd: -8 }),
    ...(disabled && { opacity: 0.5 }),
    native: { alignSelf: 'flex-start' },
    web: {
      display: 'inline-flex',
      cursor: disabled ? 'not-allowed' : 'pointer',
      ...(variant === 'outside'
        ? {
            '& input:checked ~ .sw-track > .sw-pill': checkedTrackOf(colors),
            '&:has(input:focus-visible) .sw-pill': ring(theme, trackRadius),
          }
        : {
            '& input:checked ~ .sw-track': checkedTrackOf(colors),
            '&:has(input:focus-visible) .sw-track': ring(theme, trackRadius),
          }),
      '& input:checked ~ .sw-track .sw-thumb': {
        transform: dir({ ltr: `translateX(${translate}px)`, rtl: `translateX(-${translate}px)` }),
        backgroundColor: colors.checkedThumb,
      },
      '& input:not(:checked) ~ .sw-track .sw-checked-icon': hidden,
      '& input:checked ~ .sw-track .sw-icon': hidden,
      '& .sw-track .sw-icon': { color: colors.icon },
      '& .sw-track .sw-checked-icon': { color: colors.checkedIcon },
    },
  }
}

/** The duration of the moves of a variant: the thumb's, and the fade of the colours. */
export const switchMoveTime = (variant: SwitchVariant) => (variant === 'inside' ? 300 : 150)

const duration = switchMoveTime

/** The fade of a part's colour, over the time of its variant. */
const colorFade = (variant: SwitchVariant) =>
  transition({ property: 'background-color', duration: duration(variant), easing: 'ease' })

/**
 * The track lays the thumb out in a row: at its start, and on a phone at its end when checked. An
 * outside track is the thumb's height, its pill behind it; an inside one is the pill.
 */
export const switchTrackStyles: PartStyle = ({
  theme,
  size,
  variant,
  shape,
  color,
  bg,
  isChecked,
  ...fixed
}) => {
  const metrics = switchMetrics(size, variant)
  const { trackWidth, trackHeight, thumb } = metrics
  const corners = cornersOf(theme, metrics, variant, shape)
  const colors = switchColorsOf(theme, color, bg, fixed)
  const layout = {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'relative',
    flexShrink: 0,
    width: trackWidth,
    native: { justifyContent: isChecked ? 'flex-end' : 'flex-start' },
  } as const
  if (variant === 'outside') return { ...layout, height: thumb }
  const edge = trackEdge(colors, isChecked)
  return {
    ...layout,
    height: trackHeight,
    borderRadius: corners.track,
    backgroundColor: colors.track,
    ...colorFade(variant),
    native: {
      ...layout.native,
      ...edge.native,
      ...(isChecked && { backgroundColor: colors.checkedTrack }),
    },
    web: { ...edge.web, ...(corners.web && { borderRadius: corners.web.track }) },
  }
}

/** The pill of an outside track, centred across it, behind the thumb. */
export const switchPillStyles: PartStyle = ({
  theme,
  size,
  variant,
  shape,
  color,
  bg,
  isChecked,
  ...fixed
}) => {
  const metrics = switchMetrics(size, variant)
  const { trackHeight, thumb } = metrics
  const corners = cornersOf(theme, metrics, variant, shape)
  const colors = switchColorsOf(theme, color, bg, fixed)
  const edge = trackEdge(colors, isChecked)
  return {
    display: 'flex',
    position: 'absolute',
    left: 0,
    right: 0,
    top: (thumb - trackHeight) / 2,
    height: trackHeight,
    borderRadius: corners.track,
    backgroundColor: colors.track,
    ...colorFade(variant),
    native: { ...edge.native, ...(isChecked && { backgroundColor: colors.checkedTrack }) },
    web: { ...edge.web, ...(corners.web && { borderRadius: corners.web.track }) },
  }
}

/** The thumb: a disc that centres its mark, over the track and its marks. */
export const switchThumbStyles: PartStyle = ({
  theme,
  size,
  variant,
  shape,
  color,
  bg,
  isChecked,
  ...fixed
}) => {
  const metrics = switchMetrics(size, variant)
  const { thumb, thumbStart } = metrics
  const corners = cornersOf(theme, metrics, variant, shape)
  const colors = switchColorsOf(theme, color, bg, fixed)
  const time = duration(variant)
  // A phone's inside track lays the thumb out inside its edge: the thumb keeps its place from the
  // track's outer edge.
  const inset =
    variant === 'inside' && colors.trackEdge !== undefined
      ? thumbStart - SWITCH_TRACK_EDGE
      : thumbStart
  return {
    display: 'flex',
    width: thumb,
    height: thumb,
    marginInlineStart: thumbStart,
    marginInlineEnd: thumbStart,
    borderRadius: corners.thumb,
    backgroundColor: colors.thumb,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    // No `overflow: 'hidden'` on a phone: iOS draws no shadow outside a view that clips, and a light
    // thumb on a light page is outlined by its shadow alone. Its marks fit inside it.
    native: {
      marginInlineStart: inset,
      marginInlineEnd: inset,
      ...(isChecked && { backgroundColor: colors.checkedThumb }),
      ...colorFade(variant),
    },
    web: {
      overflow: 'hidden',
      ...(corners.web && { borderRadius: corners.web.thumb }),
      ...transitions([
        transition({ property: 'transform', duration: time, easing: 'ease' }),
        transition({ property: 'background-color', duration: time, easing: 'ease' }),
      ]),
    },
  }
}

/** The thumb's shadow, a RangeInput's thumb's too. */
export const switchThumbShadow: PartStyle = ({ theme }) => controlThumbShadowStyle(theme)

/**
 * A mark of an inside track, at its start or its end, centred across it and in the half of the track the
 * thumb leaves.
 */
export const switchTrackMarkStyles: SharedStyleFunction<
  StyleTheme,
  { side: 'start' | 'end'; markInset: number; markWidth: number }
> = ({ side, markInset, markWidth }) => ({
  display: 'flex',
  position: 'absolute',
  top: 0,
  bottom: 0,
  // The half of the track the thumb leaves: the mark centred in it.
  width: markWidth,
  alignItems: 'center',
  justifyContent: 'center',
  pointerEvents: 'none',
  ...(side === 'start' ? { insetInlineStart: markInset } : { insetInlineEnd: markInset }),
})
