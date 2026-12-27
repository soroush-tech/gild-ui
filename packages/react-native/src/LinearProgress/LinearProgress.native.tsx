import { transition } from '@umber-style/motion'
import { themeDefault } from '@gild-ui/core/theme'
import { isLeftMirrored } from '../platform/leftSide'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import type {
  LinearProgressEasing,
  LinearProgressVariant,
} from '@gild-ui/shared/props/LinearProgress'
import {
  LINEAR_PROGRESS_THICKNESS,
  linearProgressBarStyles,
  linearProgressSecondaryBarStyles,
  linearProgressSegmentStyles,
  linearProgressShouldForwardProp,
  linearProgressStyles,
  linearProgressSystemProps,
  linearProgressTravelerStyles,
  linearProgressValues,
} from '@gild-ui/shared/styles/LinearProgress'
import type { LinearProgressProps } from '@gild-ui/react-core/LinearProgress/LinearProgress.types'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'

// The phone's LinearProgress, over the same props as the web's: `View`s, with the bars of the web
// moved by the motion driver. A phone has no `currentColor`: each part is painted with the color of
// the bar (`inherit` is the color of the text). A value is the scale of its bar, as wide as the track,
// which the driver eases. The track is the controls' track, as a Switch that is off, whatever the color;
// the dotted edge of a buffer, a gradient on the web, is the track.

interface PartProps {
  /** The color of the bar, as a real value. */
  tone: string
  variant?: LinearProgressVariant
  easing?: LinearProgressEasing
  /** The bar follows its value at once: no transition. */
  disableTransition?: boolean
  buffer?: boolean
  /** How much of the track the bar covers, in percent. */
  percent?: number
  isCopy?: boolean
}

const OWN = new Set([
  'tone',
  'variant',
  'easing',
  'disableTransition',
  'buffer',
  'percent',
  'isCopy',
])
const options = (slot: string, label: string) => ({
  name: 'LinearProgress',
  slot,
  label,
  shouldForwardProp: (prop: string) => !OWN.has(prop),
})

// The track behind the bars, also behind a buffer.
const track = ({ theme }: { theme: StyleTheme }) => ({
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  backgroundColor: theme.control.track,
})

// A bar of a value: as wide as the track, and scaled to its percentage from the track's start edge -
// the side a `left` is laid out from, the right in a right-to-left app that swaps left and right - by
// a transform alone, which the driver eases with nothing laid out again on a frame (and sets at once with
// `disableTransition`).
const valueBar = (
  percent: number,
  easing: LinearProgressEasing,
  tone: string,
  disableTransition?: boolean
) => ({
  position: 'absolute' as const,
  top: 0,
  bottom: 0,
  left: 0,
  width: '100%',
  transformOrigin: isLeftMirrored() ? 'right' : 'left',
  // A phone's list of transforms, which the web's style type does not name.
  transform: [{ scaleX: percent / 100 }] as never,
  backgroundColor: tone,
  ...(!disableTransition && transition({ property: 'transform', duration: 400, easing })),
})

// Naming a motion key in an object style makes the binding draw an animated view from the first
// render, so a bar whose animation or transition is a style of its props does not mount again.
const moving = transition({ property: 'none', duration: 0 })

const LinearProgressTrack = styled('div', options('track', 'LinearProgressTrack'))<PartProps>(track)
const LinearProgressDash = styled('div', options('dash', 'LinearProgressDash'))<PartProps>(track)

const LinearProgressBar = styled('div', options('bar', 'LinearProgressBar'))<PartProps>(
  moving,
  ({ variant, easing = 'linear', disableTransition, percent = 0, tone }) =>
    variant === 'determinate'
      ? valueBar(percent, easing, tone, disableTransition)
      : { ...linearProgressBarStyles({ variant, easing }), backgroundColor: tone }
)

const LinearProgressBarSecondary = styled(
  'div',
  options('secondaryBar', 'LinearProgressBarSecondary')
)<PartProps>(moving, ({ buffer, easing = 'linear', disableTransition, percent = 0, tone }) =>
  buffer
    ? { ...valueBar(percent, easing, tone, disableTransition), opacity: 0.4 }
    : { ...linearProgressSecondaryBarStyles({ easing }), backgroundColor: tone }
)

const LinearProgressTraveler = styled('div', options('traveler', 'LinearProgressTraveler'))<
  Pick<PartProps, 'easing'>
>(moving, linearProgressTravelerStyles)

const LinearProgressSegment = styled(
  'div',
  options('segment', 'LinearProgressSegment')
)<PartProps>(({ percent = 0, isCopy, tone }) => ({
  ...linearProgressSegmentStyles({ percent, isCopy }),
  backgroundColor: tone,
}))

// The thickness, the turn of a query and the round ends are the web's.
const [, thicknessStyle, , directionStyle, roundStyle] = linearProgressStyles

const LinearProgressRoot = styled('div', {
  name: 'LinearProgress',
  label: 'LinearProgress',
  shouldForwardProp: linearProgressShouldForwardProp,
  systemProps: linearProgressSystemProps,
})<LinearProgressProps>(
  { position: 'relative', overflow: 'hidden', width: '100%' },
  thicknessStyle,
  directionStyle,
  roundStyle
)

export function LinearProgress({
  variant = 'indeterminate',
  color,
  thickness = LINEAR_PROGRESS_THICKNESS,
  value,
  buffer = false,
  valueBuffer,
  min = 0,
  max = 100,
  spinning = false,
  easing = 'linear',
  disableTransition = false,
  showTrack = true,
  round = false,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<LinearProgressProps>) {
  const theme = useTheme()
  const resolved = color ?? themeDefault(theme, 'color', 'primary')
  const tone = resolved === 'inherit' ? theme.text.initial : theme.palette[resolved].main
  const { isDeterminate, isBuffer, isSpinning, normalizedValue, valuePercent, bufferPercent } =
    linearProgressValues({ variant, buffer, spinning, value, valueBuffer, min, max })

  const ariaProps = isDeterminate
    ? { 'aria-valuenow': normalizedValue, 'aria-valuemin': min, 'aria-valuemax': max }
    : {}

  return (
    <LinearProgressRoot
      role="progressbar"
      aria-label="Loading"
      variant={variant}
      thickness={thickness}
      round={round}
      {...ariaProps}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {showTrack &&
        (isBuffer ? (
          <LinearProgressDash tone={tone} {...mergeOverrides(slotProps?.dash)} />
        ) : (
          <LinearProgressTrack tone={tone} {...mergeOverrides(slotProps?.track)} />
        ))}
      {(!isDeterminate || isBuffer) && (
        <LinearProgressBarSecondary
          tone={tone}
          buffer={isBuffer}
          easing={easing}
          disableTransition={disableTransition}
          percent={bufferPercent}
          {...mergeOverrides(slotProps?.secondaryBar)}
        />
      )}
      {isSpinning ? (
        <LinearProgressTraveler easing={easing} {...mergeOverrides(slotProps?.traveler)}>
          <LinearProgressSegment
            tone={tone}
            percent={valuePercent}
            {...mergeOverrides(slotProps?.segment)}
          />
          <LinearProgressSegment
            tone={tone}
            percent={valuePercent}
            isCopy
            {...mergeOverrides(slotProps?.segment)}
          />
        </LinearProgressTraveler>
      ) : (
        <LinearProgressBar
          tone={tone}
          variant={variant}
          easing={easing}
          disableTransition={disableTransition}
          percent={valuePercent}
          {...mergeOverrides(slotProps?.bar)}
        />
      )}
    </LinearProgressRoot>
  )
}
