import { defineComponent, h, watchEffect, type SlotsType } from 'vue'
import { useStyleValue } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { mergeOverrides } from '../overrides'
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
} from '@gild-ui/shared/styles/CircularProgress'
import type { CircularProgressProps, CircularProgressSlots } from './CircularProgress.types'

// --- Internal sub-components -------------------------------------------------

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
})(circularProgressCircleStyles)

// --- Styled root -------------------------------------------------------------

// The root is a <span>; the <svg> inside is a plain element that fills it.
const CircularProgressRoot = styled('span', {
  name: 'CircularProgress',
  label: 'CircularProgress',
  shouldForwardProp: circularProgressShouldForwardProp,
  systemProps: circularProgressSystemProps,
})(...circularProgressStyles)

// --- Public component --------------------------------------------------------

export const CircularProgress = defineComponent<
  CircularProgressProps,
  Record<never, never>,
  string,
  SlotsType<CircularProgressSlots>
>(
  (props, { attrs }) => {
    // The offset is one CSS variable: the arc's class stays the same as the value changes. A ring
    // whose `max` is 0 has no offset that is a number: 0, the full ring, which the engine takes.
    const offsetOf = () => {
      const { dashOffset } = circularProgressGeometry({
        thickness: props.thickness ?? CIRCULAR_PROGRESS_THICKNESS,
        value: props.value,
        min: props.min ?? 0,
        max: props.max ?? 100,
      })
      return Number.isFinite(dashOffset) ? dashOffset : 0
    }
    const offset = useStyleValue(offsetOf(), 'px')
    watchEffect(() => {
      offset.value = offsetOf()
    })

    return () => {
      const {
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
        slotProps,
        style,
      } = props
      const { r, circumference } = circularProgressGeometry({
        thickness,
        value,
        min,
        max,
      })
      const ring = { cx: VIEWBOX / 2, cy: VIEWBOX / 2, r, 'stroke-width': thickness }
      const ariaProps =
        variant === 'determinate'
          ? { 'aria-valuenow': value, 'aria-valuemin': min, 'aria-valuemax': max }
          : {}

      return h(
        CircularProgressRoot,
        {
          role: 'progressbar',
          'aria-label': 'Loading',
          color,
          size,
          variant,
          spinning,
          easing,
          ...ariaProps,
          ...rootProps({ slotProps, style }, attrs),
        },
        () =>
          // Decorative: the progressbar role and its label are on the root.
          h(
            'svg',
            {
              viewBox: `0 0 ${VIEWBOX} ${VIEWBOX}`,
              width: '100%',
              height: '100%',
              'aria-hidden': 'true',
            },
            [
              showTrack &&
                h(CircularProgressTrack, { ...ring, ...mergeOverrides(slotProps?.track) }),
              h(CircularProgressCircle, {
                ...ring,
                variant,
                disableShrink,
                circumference,
                dashOffset: offset,
                easing,
                disableTransition,
                ...mergeOverrides(slotProps?.circle),
              }),
            ].filter(Boolean)
          )
      )
    }
  },
  {
    name: 'CircularProgress',
    inheritAttrs: false,
    props: {
      ...declare(
        'variant',
        'color',
        'size',
        'thickness',
        'value',
        'min',
        'max',
        'easing',
        'slotProps',
        'style'
      ),
      disableShrink: flag,
      spinning: flag,
      disableTransition: flag,
      showTrack: flag,
    },
    slots: {},
  }
)
