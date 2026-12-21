'use client'

import type { ComponentType } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import {
  LINEAR_PROGRESS_THICKNESS,
  linearProgressShouldForwardProp,
  linearProgressSystemProps,
  linearProgressValues,
} from '@gild-ui/shared/styles/LinearProgress'
import { useLivePercent } from '../base/livePercent'
import { useColorScope } from '../base/ColorScope'
import { BaseInline } from '../base/Inline'
import { useTheme, type SharedStyleFunction, type StyleTheme } from '../engine/styleEngine'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  linearProgressBarStyles,
  linearProgressDashStyles,
  linearProgressPartMotion,
  linearProgressPartShouldForwardProp,
  linearProgressSecondaryBarStyles,
  linearProgressSegmentStyles,
  linearProgressStyles,
  linearProgressTrackStyles,
  linearProgressTravelerStyles,
  type LinearProgressPartProps,
} from './LinearProgress.styles'
import type { LinearProgressProps } from '../../../react/src/LinearProgress/LinearProgress.types'

type Props = Record<string, unknown>

/** A part of the bar, a theme's slot: a `span` on the web, a view on a phone. */
const part = (
  slot: string,
  label: string,
  styles: SharedStyleFunction<StyleTheme, LinearProgressPartProps>
) =>
  styled(BaseInline, {
    name: 'LinearProgress',
    slot,
    label,
    shouldForwardProp: linearProgressPartShouldForwardProp,
  })(linearProgressPartMotion, styles) as unknown as ComponentType<Props>

const LinearProgressTrack = part('track', 'LinearProgressTrack', linearProgressTrackStyles)
const LinearProgressDash = part('dash', 'LinearProgressDash', linearProgressDashStyles)
const LinearProgressBar = part('bar', 'LinearProgressBar', linearProgressBarStyles)
const LinearProgressTraveler = part(
  'traveler',
  'LinearProgressTraveler',
  linearProgressTravelerStyles
)
const LinearProgressSegment = part('segment', 'LinearProgressSegment', linearProgressSegmentStyles)
const LinearProgressBarSecondary = part(
  'secondaryBar',
  'LinearProgressBarSecondary',
  linearProgressSecondaryBarStyles
)

const LinearProgressRoot = styled(BaseInline, {
  name: 'LinearProgress',
  label: 'LinearProgress',
  shouldForwardProp: linearProgressShouldForwardProp,
  systemProps: systemParsers(linearProgressSystemProps),
})(...linearProgressStyles) as unknown as ComponentType<Props>

/**
 * A linear progress bar, indeterminate, query or determinate, with a buffer or a spinning segment, and
 * the `progressbar` role: `span`s on the web, views on a phone. Its props are `@gild-ui/react`'s.
 */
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
  const scope = useColorScope()
  const resolved = color ?? themeDefault(theme, 'color', 'primary')
  // The paint of the parts on a phone; the web's is the CSS `color` of the root, as `currentColor`.
  const tone = resolved === 'inherit' ? (scope ?? theme.text.initial) : theme.palette[resolved].main
  const { isDeterminate, isBuffer, isSpinning, normalizedValue, valuePercent, bufferPercent } =
    linearProgressValues({ variant, buffer, spinning, value, valueBuffer, min, max })
  // Each percentage is one CSS variable on the web: a part's class stays the same as its value changes.
  const valueLive = useLivePercent(valuePercent)
  const bufferLive = useLivePercent(bufferPercent)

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
          percent={bufferLive}
          {...mergeOverrides(slotProps?.secondaryBar)}
        />
      )}
      {isSpinning ? (
        <LinearProgressTraveler easing={easing} {...mergeOverrides(slotProps?.traveler)}>
          <LinearProgressSegment
            tone={tone}
            percent={valueLive}
            {...mergeOverrides(slotProps?.segment)}
          />
          <LinearProgressSegment
            tone={tone}
            percent={valueLive}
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
          percent={valueLive}
          {...mergeOverrides(slotProps?.bar)}
        />
      )}
    </LinearProgressRoot>
  )
}
