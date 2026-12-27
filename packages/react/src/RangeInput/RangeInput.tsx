'use client'

import { Fragment, useId, useRef, type ComponentProps } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { dir } from '@umber-style/rtl'
import { useLiveValue } from '../style/hooks/useLiveValue'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { useRangeInput } from './hooks/useRangeInput'
import {
  isRangeMarkActive,
  rangeInputCenteredTranslate,
  rangeInputInputShouldForwardProp,
  rangeInputInputStyles,
  rangeInputMarkLabelShouldForwardProp,
  rangeInputMarkLabelStyles,
  rangeInputMarkShouldForwardProp,
  rangeInputMarkStyles,
  rangeInputRailShouldForwardProp,
  rangeInputRailStyles,
  rangeInputRootStyles,
  rangeInputShouldForwardProp,
  rangeInputSystemProps,
  rangeInputThumbShouldForwardProp,
  rangeInputThumbStyles,
  rangeInputTrackShouldForwardProp,
  rangeInputTrackStyles,
  rangeInputValueLabelShouldForwardProp,
  rangeInputValueLabelStyles,
  valueToPercent,
  type RangeInputAxisStyleProps,
  type RangeInputMarkStyleProps,
  type RangeInputRailStyleProps,
  type RangeInputRootStyleProps,
  type RangeInputThumbStyleProps,
  type RangeInputTrackStyleProps,
} from '@gild-ui/shared/styles/RangeInput'
import type { RangeInputOrientation as Orientation } from '@gild-ui/shared/props/RangeInput'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { ariaAttributesOf, resolveRangeInput } from '@gild-ui/shared/logic/RangeInput'
import type { RangeInputProps } from '@gild-ui/react-core/RangeInput/RangeInput.types'

export type { RangeInputProps } from '@gild-ui/react-core/RangeInput/RangeInput.types'

const RangeInputRoot = styled('span', {
  name: 'RangeInput',
  label: 'RangeInput',
  shouldForwardProp: rangeInputShouldForwardProp,
  systemProps: rangeInputSystemProps,
})<RangeInputRootStyleProps>(rangeInputRootStyles)

const RangeInputRail = styled('span', {
  name: 'RangeInput',
  slot: 'rail',
  label: 'RangeInputRail',
  shouldForwardProp: rangeInputRailShouldForwardProp,
})<RangeInputRailStyleProps>(rangeInputRailStyles)

const RangeInputTrack = styled('span', {
  name: 'RangeInput',
  slot: 'track',
  label: 'RangeInputTrack',
  shouldForwardProp: rangeInputTrackShouldForwardProp,
})<RangeInputTrackStyleProps>(rangeInputTrackStyles)

// ─── Marks ────────────────────────────────────────────────────────────────────

const RangeInputMark = styled('span', {
  name: 'RangeInput',
  slot: 'mark',
  label: 'RangeInputMark',
  shouldForwardProp: rangeInputMarkShouldForwardProp,
})<RangeInputMarkStyleProps>(rangeInputMarkStyles)

const RangeInputMarkLabel = styled('span', {
  name: 'RangeInput',
  slot: 'markLabel',
  label: 'RangeInputMarkLabel',
  shouldForwardProp: rangeInputMarkLabelShouldForwardProp,
})<RangeInputAxisStyleProps & { percent: number }>((props) => ({
  ...rangeInputMarkLabelStyles(props),
  // Its edge is the start edge: right to left, the centering goes the other way.
  ...(props.orientation !== 'vertical' && { transform: dir(rangeInputCenteredTranslate) }),
}))

// ─── Thumb ────────────────────────────────────────────────────────────────────

const RangeInputThumb = styled('span', {
  name: 'RangeInput',
  slot: 'thumb',
  label: 'RangeInputThumb',
  shouldForwardProp: rangeInputThumbShouldForwardProp,
})<RangeInputThumbStyleProps>(rangeInputThumbStyles)

// A thumb knows its own place, so it holds the live value of it.
function PlacedThumb({
  percent,
  ...rest
}: Readonly<Omit<ComponentProps<typeof RangeInputThumb>, 'place'> & { percent: number }>) {
  return <RangeInputThumb place={useLiveValue(percent, '%')} {...rest} />
}

const RangeInputInput = styled('input', {
  name: 'RangeInput',
  slot: 'input',
  label: 'RangeInputInput',
  shouldForwardProp: rangeInputInputShouldForwardProp,
})<{ orientation: Orientation }>(rangeInputInputStyles)

const RangeInputValueLabel = styled('span', {
  name: 'RangeInput',
  slot: 'valueLabel',
  label: 'RangeInputValueLabel',
  shouldForwardProp: rangeInputValueLabelShouldForwardProp,
})<{ color: keyof Theme['palette']; orientation: Orientation; isOpen: boolean }>((props) => ({
  ...rangeInputValueLabelStyles(props),
  ...(props.orientation !== 'vertical' && { transform: dir(rangeInputCenteredTranslate) }),
}))

/**
 * @description A slider: one value on a range, or two or more thumbs for a range of values.
 * Each thumb is a visually hidden native `<input type="range">`, so the keys (the arrows, Page,
 * Home and End), assistive technology and forms work as the platform's; the pointer drags a thumb,
 * touch included. Marks, a value label, a vertical layout and a track drawn or not or inverted.
 * In a `FormControl` it takes the field's size, color, error, and disabled state, and its
 * `FormLabel` targets the first thumb.
 */
export function RangeInput({
  value,
  defaultValue,
  onChange,
  onChangeCommitted,
  min = 0,
  max = 100,
  step: stepProp,
  shiftStep: shiftStepProp,
  marks: marksProp,
  orientation: orientationProp,
  track: trackProp,
  scale = (entry: number) => entry,
  valueLabel: valueLabelProp,
  formatValueLabel,
  getAriaLabel,
  getAriaValueText,
  shouldSwapThumbs: shouldSwapProp,
  size: sizeProp,
  color: colorProp,
  disabled: disabledProp,
  error: errorProp,
  name,
  id: idProp,
  className,
  style,
  slotProps,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...others
}: Readonly<RangeInputProps>) {
  // The `aria-*` attributes go to every thumb's input, each a slider; the `data-*` ones, as `id`, to the
  // first, so a test id names one element. The style props and `style` and `className` stay on the root.
  const [attributes, rest] = splitAttributes(others)
  const ariaAttributes = ariaAttributesOf(attributes)
  const dp = useDefaultProps('RangeInput')
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    size: sizeProp ?? dp.size,
    color: colorProp ?? dp.color,
  })
  const { color, step, shiftStep, orientation, track, valueLabel, shouldSwapThumbs, marks } =
    resolveRangeInput(
      {
        step: stepProp,
        shiftStep: shiftStepProp,
        orientation: orientationProp,
        track: trackProp,
        valueLabel: valueLabelProp,
        shouldSwapThumbs: shouldSwapProp,
        marks: marksProp,
        min,
        max,
      },
      dp,
      fc
    )

  const rootRef = useRef<HTMLSpanElement>(null)
  const baseId = useId()
  const range = useRangeInput({
    value,
    defaultValue,
    min,
    max,
    step,
    shiftStep,
    marks,
    orientation,
    shouldSwapThumbs,
    isDisabled: fc.disabled,
    name,
    rootRef,
    onChange,
    onChangeCommitted,
  })

  const { values } = range
  // A thumb has no identity but its place among the thumbs: its key is its place under this slider's id.
  const thumbKeys = values.map((_, position) => `${baseId}-${position}`)
  const trackStart = valueToPercent(range.isRange ? values[0] : min, min, max)
  const trackEnd = valueToPercent(values.at(-1)!, min, max)
  const isInverted = track === 'inverted'
  const axis = { size: fc.size, orientation }
  const isDragging = range.active !== -1

  const trackFrom = useLiveValue(trackStart, '%')
  const trackSpan = useLiveValue(trackEnd - trackStart, '%')

  return (
    <RangeInputRoot
      ref={rootRef}
      isDisabled={fc.disabled}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...axis}
      {...range.rootProps}
      {...rest}
    >
      <RangeInputRail color={color} isInverted={isInverted} {...axis} {...slotProps?.rail} />
      {track !== false && (
        <RangeInputTrack
          color={color}
          isInverted={isInverted}
          isDragging={isDragging}
          from={trackFrom}
          span={trackSpan}
          {...axis}
          {...slotProps?.track}
        />
      )}
      {marks
        .filter((mark) => mark.value >= min && mark.value <= max)
        .map((mark) => (
          <Fragment key={mark.value}>
            <RangeInputMark
              data-mark={mark.value}
              color={color}
              isActive={isRangeMarkActive(mark.value, values, { track, isRange: range.isRange })}
              percent={valueToPercent(mark.value, min, max)}
              {...axis}
              {...slotProps?.mark}
            />
            {mark.label != null && (
              <RangeInputMarkLabel
                aria-hidden
                percent={valueToPercent(mark.value, min, max)}
                {...axis}
                {...slotProps?.markLabel}
              >
                {mark.label}
              </RangeInputMarkLabel>
            )}
          </Fragment>
        ))}
      {values.map((thumbValue, index) => {
        const isShown =
          valueLabel === 'on' ||
          (valueLabel === 'auto' && [range.active, range.hovered, range.focused].includes(index))
        const input = range.getInputProps(index)
        return (
          <PlacedThumb
            key={thumbKeys[index]}
            data-index={index}
            color={color}
            isActive={range.active === index}
            isPassive={range.active !== -1 && range.active !== index}
            percent={valueToPercent(thumbValue, min, max)}
            isLastUsed={range.lastUsed === index}
            {...axis}
            {...slotProps?.thumb}
            {...range.getThumbProps(index)}
          >
            {valueLabel !== 'off' && (
              <RangeInputValueLabel
                aria-hidden
                color={color}
                orientation={orientation}
                isOpen={isShown}
                {...slotProps?.valueLabel}
              >
                {formatValueLabel ? formatValueLabel(scale(thumbValue), index) : scale(thumbValue)}
              </RangeInputValueLabel>
            )}
            <RangeInputInput
              {...slotProps?.input}
              {...(index === 0 ? attributes : ariaAttributes)}
              type="range"
              orientation={orientation}
              data-index={index}
              id={index === 0 ? fc.id : undefined}
              name={name}
              min={min}
              max={max}
              step={step ?? 'any'}
              value={thumbValue}
              disabled={fc.disabled}
              aria-label={getAriaLabel?.(index) ?? ariaLabel}
              aria-labelledby={ariaLabelledby ?? fc.labelId}
              aria-describedby={ariaDescribedby ?? fc['aria-describedby']}
              aria-invalid={fc.error || undefined}
              aria-orientation={orientation}
              aria-valuemin={scale(min)}
              aria-valuemax={scale(max)}
              aria-valuenow={scale(thumbValue)}
              aria-valuetext={getAriaValueText?.(scale(thumbValue), index)}
              {...input}
            />
          </PlacedThumb>
        )
      })}
    </RangeInputRoot>
  )
}
