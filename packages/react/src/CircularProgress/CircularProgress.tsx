import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { useRenderedValue } from '../style/hooks/useRenderedValue'
import {
  CIRCULAR_PROGRESS_SIZE,
  CIRCULAR_PROGRESS_THICKNESS,
  CIRCULAR_PROGRESS_VIEWBOX as VIEWBOX,
  circularProgressCircleShouldForwardProp,
  circularProgressCircleStyles,
  circularProgressGeometry,
  circularProgressShouldForwardProp,
  circularProgressStyles,
  circularProgressSystemProps,
  circularProgressTrackStyles,
  type CircularProgressCircleStyleProps,
} from '@gild-ui/shared/styles/CircularProgress'
import type { CircularProgressProps } from '@gild-ui/react-core/CircularProgress/CircularProgress.types'

// ─── Internal sub-components ──────────────────────────────────────────────────

const CircularProgressTrack = styled('circle', {
  name: 'CircularProgress',
  slot: 'track',
  label: 'CircularProgressTrack',
})(circularProgressTrackStyles)

const CircularProgressCircle = styled('circle', {
  name: 'CircularProgress',
  slot: 'circle',
  label: 'CircularProgressCircle',
  shouldForwardProp: circularProgressCircleShouldForwardProp,
})<CircularProgressCircleStyleProps>(circularProgressCircleStyles)

// ─── Styled root ──────────────────────────────────────────────────────────────

// Root is a <span> to avoid SVG attribute type conflicts with styled-system's
// LayoutProps (SVGAttributes.height is string|number; LayoutProps.height can be null).
// The <svg> inside is a plain element that fills the span via width/height="100%".
const CircularProgressRoot = styled('span', {
  name: 'CircularProgress',
  label: 'CircularProgress',
  shouldForwardProp: circularProgressShouldForwardProp,
  systemProps: circularProgressSystemProps,
})<CircularProgressProps>(...circularProgressStyles)

// ─── Public component ─────────────────────────────────────────────────────────

export function CircularProgress({
  variant = 'indeterminate',
  // undefined resolves to themeDefault(theme, 'color', 'primary') in the styled layer.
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
  const { r, circumference, dashOffset } = circularProgressGeometry({ thickness, value, min, max })
  // The offset is one CSS variable: the arc's class stays the same as the value changes.
  const offset = useRenderedValue(dashOffset, 'px')

  const ariaProps =
    variant === 'determinate'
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
      <svg viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} width="100%" height="100%" aria-hidden="true">
        {showTrack && (
          <CircularProgressTrack
            cx={VIEWBOX / 2}
            cy={VIEWBOX / 2}
            r={r}
            strokeWidth={thickness}
            {...slotProps?.track}
          />
        )}
        <CircularProgressCircle
          cx={VIEWBOX / 2}
          cy={VIEWBOX / 2}
          r={r}
          strokeWidth={thickness}
          variant={variant}
          disableShrink={disableShrink}
          circumference={circumference}
          dashOffset={offset}
          easing={easing}
          disableTransition={disableTransition}
          {...slotProps?.circle}
        />
      </svg>
    </CircularProgressRoot>
  )
}
