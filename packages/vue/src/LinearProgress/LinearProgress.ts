import { defineComponent, h, type SlotsType } from 'vue'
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
 * The transform is a style object, as on the web: it becomes a class, one for each value.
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
  (props, { attrs }) =>
    () => {
      const {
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
        showTrack = true,
        round = false,
        slotProps,
        style,
      } = props
      const { isDeterminate, isBuffer, isSpinning, normalizedValue, valuePercent, bufferPercent } =
        linearProgressValues({ variant, buffer, spinning, value, valueBuffer, min, max })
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
          ...withOwn(
            slotProps?.secondaryBar,
            isBuffer ? linearProgressShift(bufferPercent) : undefined
          ),
        })
      const segment = (isCopy: boolean) =>
        h(LinearProgressSegment, {
          percent: valuePercent,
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
            ...withOwn(
              slotProps?.bar,
              isDeterminate ? linearProgressShift(valuePercent) : undefined
            ),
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
      showTrack: flag,
      round: flag,
    },
    slots: {},
  }
)
