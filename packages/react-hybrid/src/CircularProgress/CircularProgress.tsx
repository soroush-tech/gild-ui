'use client'

import type { ComponentType } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import {
  CIRCULAR_PROGRESS_SIZE,
  CIRCULAR_PROGRESS_THICKNESS,
  CIRCULAR_PROGRESS_VIEWBOX as VIEWBOX,
  circularProgressCircleShouldForwardProp,
  circularProgressGeometry,
  circularProgressShouldForwardProp,
  circularProgressSystemProps,
} from '@gild-ui/shared/styles/CircularProgress'
import { useLiveNumber } from '../base/liveNumber'
import { useColorScope } from '../base/ColorScope'
import { BaseInline } from '../base/Inline'
import { BaseCircle, BaseSvg } from '../base/Svg'
import { useTheme } from '../engine/styleEngine'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  circularProgressCircleStyles,
  circularProgressStyles,
  circularProgressTrackStyles,
} from './CircularProgress.styles'
import type { CircularProgressProps } from '@gild-ui/react-core/CircularProgress/CircularProgress.types'

type Props = Record<string, unknown>

const CircularProgressTrack = styled(BaseCircle, {
  name: 'CircularProgress',
  slot: 'track',
  label: 'CircularProgressTrack',
})(circularProgressTrackStyles) as ComponentType<Props>

const CircularProgressCircle = styled(BaseCircle, {
  name: 'CircularProgress',
  slot: 'circle',
  label: 'CircularProgressCircle',
  shouldForwardProp: circularProgressCircleShouldForwardProp,
})(circularProgressCircleStyles)

const CircularProgressRoot = styled(BaseInline, {
  name: 'CircularProgress',
  label: 'CircularProgress',
  shouldForwardProp: circularProgressShouldForwardProp,
  systemProps: systemParsers(circularProgressSystemProps),
})(...circularProgressStyles) as ComponentType<Props>

/**
 * A circular progress indicator, indeterminate or the arc of `value` between `min` and `max`, with the
 * `progressbar` role: a `span` holding an `svg` on the web, a view holding the drawing on a phone. Its
 * props are `@gild-ui/react`'s.
 */
export function CircularProgress({
  variant = 'indeterminate',
  color,
  size = CIRCULAR_PROGRESS_SIZE,
  thickness = CIRCULAR_PROGRESS_THICKNESS,
  value,
  min = 0,
  max = 100,
  disableShrink = false,
  spinning = false,
  easing = 'linear',
  disableTransition = false,
  showTrack = false,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<CircularProgressProps>) {
  const theme = useTheme()
  const scope = useColorScope()
  const resolved = color ?? themeDefault(theme, 'color', 'primary')
  // The colour the drawing's `currentColor` is on a phone; the web's is the CSS `color` of the root.
  const tone = resolved === 'inherit' ? (scope ?? theme.text.initial) : theme.palette[resolved].main
  const { r, circumference, dashOffset } = circularProgressGeometry({ thickness, value, min, max })
  // The offset is one CSS variable on the web, the arc's class the same as the value changes; a number
  // that is not finite (a `max` of 0) is 0, which the engine takes.
  const offset = useLiveNumber(Number.isFinite(dashOffset) ? dashOffset : 0)
  const isDeterminate = variant === 'determinate'
  const ring = {
    cx: VIEWBOX / 2,
    cy: VIEWBOX / 2,
    r,
    strokeWidth: thickness,
    stroke: 'currentColor',
    fill: 'none',
  }

  const ariaProps = isDeterminate
    ? { 'aria-valuenow': value, 'aria-valuemin': min, 'aria-valuemax': max }
    : {}

  return (
    <CircularProgressRoot
      role="progressbar"
      aria-label="Loading"
      color={color}
      size={size}
      variant={variant}
      spinning={spinning}
      easing={easing}
      {...ariaProps}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {/* Decorative: the progressbar role and its label are on the root. */}
      <BaseSvg
        viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
        width="100%"
        height="100%"
        aria-hidden
        currentColor={tone}
      >
        {showTrack && (
          <CircularProgressTrack
            {...ring}
            stroke={theme.control.track}
            {...mergeOverrides(slotProps?.track)}
          />
        )}
        <CircularProgressCircle
          {...ring}
          strokeDasharray={isDeterminate ? circumference : '80,200'}
          strokeDashoffset={isDeterminate ? dashOffset : 0}
          variant={variant}
          disableShrink={disableShrink}
          circumference={circumference}
          dashOffset={offset}
          easing={easing}
          disableTransition={disableTransition}
          {...mergeOverrides(slotProps?.circle)}
        />
      </BaseSvg>
    </CircularProgressRoot>
  )
}
