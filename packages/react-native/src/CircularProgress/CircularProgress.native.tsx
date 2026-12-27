import type { ComponentType } from 'react'
import { transition } from '@umber-style/motion'
import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '../platform/overrides'
import { Circle, Svg } from '../platform/svg'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import {
  CIRCULAR_PROGRESS_SIZE,
  CIRCULAR_PROGRESS_THICKNESS,
  CIRCULAR_PROGRESS_VIEWBOX as VIEWBOX,
  circularProgressGeometry,
  circularProgressRotation,
  circularProgressShouldForwardProp,
  circularProgressSystemProps,
} from '@gild-ui/shared/styles/CircularProgress'
import type { CircularProgressProps } from '@gild-ui/react-core/CircularProgress/CircularProgress.types'

// The phone's CircularProgress, over the same props as the web's: a view of its size that turns with
// the motion driver, as the web's turns, and the ring drawn in it. A phone has no `currentColor`: the
// ring is given the color (`inherit` is the color of the text). The arc of the indeterminate ring
// keeps its length, and a value's arc is drawn at once: their animations are of the drawing, which
// the motion driver does not run.

const sizeStyle = ({ size = CIRCULAR_PROGRESS_SIZE }: CircularProgressProps) => ({
  width: size,
  height: size,
  flexShrink: 0,
})

const CircularProgressRoot = styled('div', {
  name: 'CircularProgress',
  label: 'CircularProgress',
  shouldForwardProp: circularProgressShouldForwardProp,
  systemProps: circularProgressSystemProps,
})<CircularProgressProps>(
  // A motion key named in an object style: the binding draws an animated view from the first render,
  // so the turn, a style of the props, does not mount the ring again.
  transition({ property: 'none', duration: 0 }),
  sizeStyle,
  circularProgressRotation
) as ComponentType<Record<string, unknown>>

export function CircularProgress({
  variant = 'indeterminate',
  color,
  size = CIRCULAR_PROGRESS_SIZE,
  thickness = CIRCULAR_PROGRESS_THICKNESS,
  value,
  min = 0,
  max = 100,
  disableShrink: _disableShrink,
  // A phone draws the arc of a value at once already: it has no transition to turn off.
  disableTransition: _disableTransition,
  spinning = false,
  easing = 'linear',
  showTrack = false,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<CircularProgressProps>) {
  const theme = useTheme()
  const resolved = color ?? themeDefault(theme, 'color', 'primary')
  const tone = resolved === 'inherit' ? theme.text.initial : theme.palette[resolved].main
  const { r, circumference, dashOffset } = circularProgressGeometry({ thickness, value, min, max })
  const isDeterminate = variant === 'determinate'
  const ring = {
    cx: VIEWBOX / 2,
    cy: VIEWBOX / 2,
    r,
    strokeWidth: thickness,
    stroke: tone,
    fill: 'none',
  }

  const ariaProps = isDeterminate
    ? { 'aria-valuenow': value, 'aria-valuemin': min, 'aria-valuemax': max }
    : {}

  return (
    <CircularProgressRoot
      role="progressbar"
      aria-label="Loading"
      size={size}
      variant={variant}
      spinning={spinning}
      easing={easing}
      {...ariaProps}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <Svg viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} width="100%" height="100%">
        {/* The track ring: the controls' track, as a Switch that is off, whatever the color. */}
        {showTrack && <Circle {...ring} stroke={theme.control.track} />}
        <Circle
          {...ring}
          strokeDasharray={isDeterminate ? [circumference] : [80, 200]}
          strokeDashoffset={isDeterminate ? dashOffset : 0}
        />
      </Svg>
    </CircularProgressRoot>
  )
}
