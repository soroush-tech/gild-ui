import { styled } from '../style/styled'
import { mergeOverrides, type StyleOverride } from '#overrides'
import {
  LINEAR_PROGRESS_THICKNESS,
  linearProgressBarShouldForwardProp,
  linearProgressBarStyles,
  linearProgressDashStyles,
  linearProgressSecondaryBarStyles,
  linearProgressSegmentShouldForwardProp,
  linearProgressSegmentStyles,
  linearProgressShift,
  linearProgressShouldForwardProp,
  linearProgressStyles,
  linearProgressSystemProps,
  linearProgressTrackStyles,
  linearProgressTravelerStyles,
  linearProgressValues,
  type LinearProgressBarStyleProps,
} from '@gild-ui/shared/styles/LinearProgress'
import type { LinearProgressProps } from './LinearProgress.types'

// ─── Internal sub-components ──────────────────────────────────────────────────

const LinearProgressTrack = styled('span', {
  name: 'LinearProgress',
  slot: 'track',
  label: 'LinearProgressTrack',
})(linearProgressTrackStyles)

const LinearProgressDash = styled('span', {
  name: 'LinearProgress',
  slot: 'dash',
  label: 'LinearProgressDash',
})(linearProgressDashStyles)

const LinearProgressBar = styled('span', {
  name: 'LinearProgress',
  slot: 'bar',
  label: 'LinearProgressBar',
  shouldForwardProp: linearProgressBarShouldForwardProp,
})<LinearProgressBarStyleProps>(linearProgressBarStyles)

const LinearProgressTraveler = styled('span', {
  name: 'LinearProgress',
  slot: 'traveler',
  label: 'LinearProgressTraveler',
  shouldForwardProp: linearProgressBarShouldForwardProp,
})<LinearProgressBarStyleProps>(linearProgressTravelerStyles)

const LinearProgressSegment = styled('span', {
  name: 'LinearProgress',
  slot: 'segment',
  label: 'LinearProgressSegment',
  shouldForwardProp: linearProgressSegmentShouldForwardProp,
})<{ percent: number; isCopy?: boolean }>(linearProgressSegmentStyles)

const LinearProgressBarSecondary = styled('span', {
  name: 'LinearProgress',
  slot: 'secondaryBar',
  label: 'LinearProgressBarSecondary',
  shouldForwardProp: linearProgressBarShouldForwardProp,
})<LinearProgressBarStyleProps>(linearProgressSecondaryBarStyles)

// ─── Styled root ──────────────────────────────────────────────────────────────

const LinearProgressRoot = styled('span', {
  name: 'LinearProgress',
  label: 'LinearProgress',
  shouldForwardProp: linearProgressShouldForwardProp,
  systemProps: linearProgressSystemProps,
})<LinearProgressProps>(...linearProgressStyles)

// ─── Public component ─────────────────────────────────────────────────────────

// The bar's own transform, then what the app gave: one style stays as it is.
const withOwn = <T,>(own: T, style: StyleOverride) => (style ? [own, style] : own)

export function LinearProgress({
  variant = 'indeterminate',
  // undefined resolves to themeDefault(theme, 'color', 'primary') in the styled layer.
  color,
  thickness = LINEAR_PROGRESS_THICKNESS,
  value,
  buffer = false,
  valueBuffer,
  min = 0,
  max = 100,
  spinning = false,
  easing = 'linear',
  showTrack = true,
  round = false,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<LinearProgressProps>) {
  const { isDeterminate, isBuffer, isSpinning, normalizedValue, valuePercent, bufferPercent } =
    linearProgressValues({ variant, buffer, spinning, value, valueBuffer, min, max })

  const barStyle = isDeterminate ? linearProgressShift(valuePercent) : undefined
  const bufferBarStyle = isBuffer ? linearProgressShift(bufferPercent) : undefined

  const ariaProps = isDeterminate
    ? { 'aria-valuenow': normalizedValue, 'aria-valuemin': min, 'aria-valuemax': max }
    : {}

  return (
    <LinearProgressRoot
      role="progressbar"
      aria-label="Loading"
      color={color}
      variant={variant}
      thickness={thickness}
      round={round}
      {...ariaProps}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {showTrack &&
        (isBuffer ? (
          <LinearProgressDash {...slotProps?.dash} />
        ) : (
          <LinearProgressTrack {...slotProps?.track} />
        ))}
      {(!isDeterminate || isBuffer) && (
        <LinearProgressBarSecondary
          buffer={isBuffer}
          easing={easing}
          {...slotProps?.secondaryBar}
          style={withOwn(bufferBarStyle, slotProps?.secondaryBar?.style)}
        />
      )}
      {isSpinning ? (
        <LinearProgressTraveler easing={easing} {...slotProps?.traveler}>
          <LinearProgressSegment percent={valuePercent} {...slotProps?.segment} />
          <LinearProgressSegment percent={valuePercent} isCopy {...slotProps?.segment} />
        </LinearProgressTraveler>
      ) : (
        <LinearProgressBar
          variant={variant}
          easing={easing}
          {...slotProps?.bar}
          style={withOwn(barStyle, slotProps?.bar?.style)}
        />
      )}
    </LinearProgressRoot>
  )
}
