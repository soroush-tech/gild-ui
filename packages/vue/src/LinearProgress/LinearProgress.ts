import { defineComponent, h, watchEffect, type SlotsType } from 'vue'
import { useStyleValue } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { mergeOverrides, type SlotOverride, type StyleOverride } from '../overrides'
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
} from '@gild-ui/shared/styles/LinearProgress'
import type { LinearProgressProps, LinearProgressSlots } from './LinearProgress.types'

// --- Internal sub-components -------------------------------------------------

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
})(linearProgressBarStyles)

const LinearProgressTraveler = styled('span', {
  name: 'LinearProgress',
  slot: 'traveler',
  label: 'LinearProgressTraveler',
  shouldForwardProp: linearProgressBarShouldForwardProp,
})(linearProgressTravelerStyles)

const LinearProgressSegment = styled('span', {
  name: 'LinearProgress',
  slot: 'segment',
  label: 'LinearProgressSegment',
  shouldForwardProp: linearProgressSegmentShouldForwardProp,
})(linearProgressSegmentStyles)

const LinearProgressBarSecondary = styled('span', {
  name: 'LinearProgress',
  slot: 'secondaryBar',
  label: 'LinearProgressBarSecondary',
  shouldForwardProp: linearProgressBarShouldForwardProp,
})(linearProgressSecondaryBarStyles)

// --- Styled root -------------------------------------------------------------

const LinearProgressRoot = styled('span', {
  name: 'LinearProgress',
  label: 'LinearProgress',
  shouldForwardProp: linearProgressShouldForwardProp,
  systemProps: linearProgressSystemProps,
})(...linearProgressStyles)

// --- Public component --------------------------------------------------------

/**
 * A bar's attributes: its slot's overrides, with its own transform first and the slot's style after.
 * The transform reads a CSS variable, so it is one class whatever the value is.
 */
const withOwn = (override: SlotOverride | undefined, own: object | undefined) => {
  const style = override?.style
  const merged = own && style ? [own, style] : (own ?? style)
  return { ...mergeOverrides(override), style: merged as StyleOverride }
}

export const LinearProgress = defineComponent<
  LinearProgressProps,
  Record<never, never>,
  string,
  SlotsType<LinearProgressSlots>
>(
  (props, { attrs }) => {
    // The percentages, from the props with their defaults.
    const percents = () =>
      linearProgressValues({
        variant: props.variant ?? 'indeterminate',
        buffer: props.buffer ?? false,
        spinning: props.spinning ?? false,
        value: props.value,
        valueBuffer: props.valueBuffer,
        min: props.min ?? 0,
        max: props.max ?? 100,
      })
    // Each percentage is one CSS variable: a bar's class stays the same as its value changes.
    const initial = percents()
    const valueLive = useStyleValue(initial.valuePercent, '%')
    const bufferLive = useStyleValue(initial.bufferPercent, '%')
    watchEffect(() => {
      const { valuePercent, bufferPercent } = percents()
      valueLive.value = valuePercent
      bufferLive.value = bufferPercent
    })

    return () => {
      const {
        variant = 'indeterminate',
        color,
        thickness = LINEAR_PROGRESS_THICKNESS,
        min = 0,
        max = 100,
        easing = 'linear',
        disableTransition = false,
        showTrack = true,
        round = false,
        slotProps,
        style,
      } = props
      const { isDeterminate, isBuffer, isSpinning, normalizedValue } = percents()
      const ariaProps = isDeterminate
        ? { 'aria-valuenow': normalizedValue, 'aria-valuemin': min, 'aria-valuemax': max }
        : {}
      const track =
        showTrack &&
        (isBuffer
          ? h(LinearProgressDash, mergeOverrides(slotProps?.dash))
          : h(LinearProgressTrack, mergeOverrides(slotProps?.track)))
      const secondary =
        (!isDeterminate || isBuffer) &&
        h(LinearProgressBarSecondary, {
          buffer: isBuffer,
          easing,
          disableTransition,
          ...withOwn(
            slotProps?.secondaryBar,
            isBuffer ? linearProgressShift(bufferLive) : undefined
          ),
        })
      const segment = (isCopy: boolean) =>
        h(LinearProgressSegment, {
          percent: valueLive,
          isCopy: isCopy || undefined,
          ...mergeOverrides(slotProps?.segment),
        })
      const bar = isSpinning
        ? h(LinearProgressTraveler, { easing, ...mergeOverrides(slotProps?.traveler) }, () => [
            segment(false),
            segment(true),
          ])
        : h(LinearProgressBar, {
            variant,
            easing,
            disableTransition,
            ...withOwn(slotProps?.bar, isDeterminate ? linearProgressShift(valueLive) : undefined),
          })

      return h(
        LinearProgressRoot,
        {
          role: 'progressbar',
          'aria-label': 'Loading',
          color,
          variant,
          thickness,
          round,
          ...ariaProps,
          ...rootProps({ slotProps, style }, attrs),
        },
        () => [track, secondary, bar].filter(Boolean)
      )
    }
  },
  {
    name: 'LinearProgress',
    inheritAttrs: false,
    props: {
      ...declare(
        'variant',
        'color',
        'thickness',
        'value',
        'valueBuffer',
        'min',
        'max',
        'easing',
        'slotProps',
        'style'
      ),
      buffer: flag,
      spinning: flag,
      disableTransition: flag,
      showTrack: flag,
      round: flag,
    },
    slots: {},
  }
)
