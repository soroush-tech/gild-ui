'use client'

import { Fragment, useContext, useId, type ComponentType, type ReactNode } from 'react'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { ariaAttributesOf, resolveRangeInput } from '@gild-ui/shared/logic/RangeInput'
import {
  isRangeMarkActive,
  rangeInputInputShouldForwardProp,
  rangeInputMarkLabelShouldForwardProp,
  rangeInputMarkShouldForwardProp,
  rangeInputRailShouldForwardProp,
  rangeInputShouldForwardProp,
  rangeInputSystemProps,
  rangeInputThumbShouldForwardProp,
  rangeInputTrackShouldForwardProp,
  rangeInputValueLabelShouldForwardProp,
  valueToPercent,
} from '@gild-ui/shared/styles/RangeInput'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import { BaseInline, BaseText, SliderInput, useLivePercent } from '../base'
import { FormControlContext } from '../FormControl/FormControlContext'
import { useFormControl } from '../FormControl/useFormControl'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  rangeInputInputStyles,
  rangeInputMarkLabelStyles,
  rangeInputMarkStyles,
  rangeInputRailStyles,
  rangeInputRootStyles,
  rangeInputThumbStyles,
  rangeInputTrackStyles,
  rangeInputValueLabelStyles,
  rangeInputValueTextStyles,
  type RangeInputMarkStyleProps,
  type RangeInputRailStyleProps,
  type RangeInputRootStyleProps,
  type RangeInputThumbStyleProps,
  type RangeInputTrackStyleProps,
  type RangeInputValueLabelStyleProps,
} from './RangeInput.styles'
import { useRangeInput } from './useRangeInput'
import type { RangeInputProps } from '../../../react/src/RangeInput/RangeInput.types'

const RangeInputRoot = styled(BaseInline, {
  name: 'RangeInput',
  label: 'RangeInput',
  shouldForwardProp: rangeInputShouldForwardProp,
  systemProps: systemParsers(rangeInputSystemProps),
})<RangeInputRootStyleProps>(rangeInputRootStyles)

const RangeInputRail = styled(BaseInline, {
  name: 'RangeInput',
  slot: 'rail',
  label: 'RangeInputRail',
  shouldForwardProp: rangeInputRailShouldForwardProp,
})<RangeInputRailStyleProps>(rangeInputRailStyles)

const RangeInputTrack = styled(BaseInline, {
  name: 'RangeInput',
  slot: 'track',
  label: 'RangeInputTrack',
  shouldForwardProp: rangeInputTrackShouldForwardProp,
})<RangeInputTrackStyleProps>(rangeInputTrackStyles)

const RangeInputMark = styled(BaseInline, {
  name: 'RangeInput',
  slot: 'mark',
  label: 'RangeInputMark',
  shouldForwardProp: rangeInputMarkShouldForwardProp,
})<RangeInputMarkStyleProps>(rangeInputMarkStyles)

const RangeInputMarkLabel = styled(BaseText, {
  name: 'RangeInput',
  slot: 'markLabel',
  label: 'RangeInputMarkLabel',
  shouldForwardProp: rangeInputMarkLabelShouldForwardProp,
})<Omit<RangeInputMarkStyleProps, 'color' | 'isActive'>>(rangeInputMarkLabelStyles)

const RangeInputThumb = styled(BaseInline, {
  name: 'RangeInput',
  slot: 'thumb',
  label: 'RangeInputThumb',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'showsLabelOnHover' && rangeInputThumbShouldForwardProp(prop, isAttribute),
})<RangeInputThumbStyleProps>(rangeInputThumbStyles)

// The element the keyboard and the screen reader use: the web's range input, a phone's adjustable view.
const RangeInputInput = styled(SliderInput, {
  name: 'RangeInput',
  slot: 'input',
  label: 'RangeInputInput',
  shouldForwardProp: rangeInputInputShouldForwardProp,
})(rangeInputInputStyles) as unknown as ComponentType<Record<string, unknown>>

const RangeInputValueLabel = styled(BaseInline, {
  name: 'RangeInput',
  slot: 'valueLabel',
  label: 'RangeInputValueLabel',
  shouldForwardProp: rangeInputValueLabelShouldForwardProp,
})<RangeInputValueLabelStyleProps>(rangeInputValueLabelStyles)

const RangeInputValueText = styled(BaseText, {
  label: 'RangeInputValueText',
  shouldForwardProp: createShouldForwardProp(['color']),
})<Pick<RangeInputValueLabelStyleProps, 'color'>>(rangeInputValueTextStyles)

// A thumb knows its own place, so it holds the live percent of it.
function PlacedThumb({
  percent,
  ...rest
}: Omit<RangeInputThumbStyleProps, 'place'> & { percent: number; children?: ReactNode }) {
  return <RangeInputThumb place={useLivePercent(percent)} {...rest} />
}

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number'

/**
 * A slider: one value on a range, or two or more thumbs for a range of values. A press on the root sets
 * the value under it on the nearest thumb, a drag keeps that thumb (the pointer of the web, a phone's
 * finger); each thumb is a range input no one sees on the web, for the keys, assistive technology and
 * forms, and a view a phone's screen reader adjusts. Marks, a value label, a vertical layout and a
 * track drawn or not or inverted. In a `FormControl` it takes the field's size, color, error and
 * disabled state, and its `FormLabel` names the thumbs. Its props are `@gild-ui/react`'s.
 */
export function RangeInput({
  value,
  defaultValue,
  onChange,
  onChangeCommitted,
  min: minProp,
  max: maxProp,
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
  // The `aria-*` attributes go to every thumb's input; the `data-*` ones, as `id`, to the first, so a
  // test id names one element. The style props and `style` and `className` stay on the root.
  const [attributes, rest] = splitAttributes(others)
  const ariaAttributes = ariaAttributesOf(attributes)
  const dp = useDefaultProps('RangeInput')
  const field = useContext(FormControlContext)
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    size: sizeProp ?? dp.size,
    color: colorProp ?? dp.color,
  })
  const {
    min,
    max,
    color,
    step,
    shiftStep,
    orientation,
    track,
    valueLabel,
    shouldSwapThumbs,
    marks,
  } = resolveRangeInput(
    {
      step: stepProp,
      shiftStep: shiftStepProp,
      orientation: orientationProp,
      track: trackProp,
      valueLabel: valueLabelProp,
      shouldSwapThumbs: shouldSwapProp,
      marks: marksProp,
      min: minProp,
      max: maxProp,
    },
    dp,
    fc
  )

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
    onChange,
    onChangeCommitted,
  })

  const { values } = range
  // A thumb has no identity but its place among the thumbs: its key is its place under this slider's id.
  const baseId = useId()
  const trackStart = valueToPercent(range.isRange ? values[0] : min, min, max)
  const trackEnd = valueToPercent(values.at(-1)!, min, max)
  const trackFrom = useLivePercent(trackStart)
  const trackSpan = useLivePercent(trackEnd - trackStart)
  const isInverted = track === 'inverted'
  const axis = { size: fc.size, orientation }

  return (
    <RangeInputRoot
      isDisabled={fc.disabled}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...axis}
      {...range.rootProps}
      {...rest}
    >
      {range.probe}
      <RangeInputRail
        color={color}
        isInverted={isInverted}
        {...axis}
        {...mergeOverrides(slotProps?.rail)}
      />
      {track !== false && (
        <RangeInputTrack
          color={color}
          isInverted={isInverted}
          isDragging={range.active !== -1}
          from={trackFrom}
          span={trackSpan}
          {...axis}
          {...mergeOverrides(slotProps?.track)}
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
              {...mergeOverrides(slotProps?.mark)}
            />
            {mark.label != null && (
              <RangeInputMarkLabel
                aria-hidden
                percent={valueToPercent(mark.value, min, max)}
                {...axis}
                {...mergeOverrides(slotProps?.markLabel)}
              >
                {mark.label}
              </RangeInputMarkLabel>
            )}
          </Fragment>
        ))}
      {values.map((thumbValue, index) => {
        const scaled = scale(thumbValue)
        const label = formatValueLabel ? formatValueLabel(scaled, index) : scaled
        return (
          <PlacedThumb
            key={`${baseId}-${index}`}
            color={color}
            isActive={range.active === index}
            isPassive={range.active !== -1 && range.active !== index}
            percent={valueToPercent(thumbValue, min, max)}
            isLastUsed={range.lastUsed === index}
            showsLabelOnHover={valueLabel === 'auto'}
            {...axis}
            {...mergeOverrides(slotProps?.thumb)}
          >
            {valueLabel !== 'off' && (
              <RangeInputValueLabel
                aria-hidden
                data-value-label
                color={color}
                orientation={orientation}
                isOpen={valueLabel === 'on' || range.active === index}
                {...mergeOverrides(slotProps?.valueLabel)}
              >
                {isText(label) ? (
                  <RangeInputValueText color={color}>{label}</RangeInputValueText>
                ) : (
                  label
                )}
              </RangeInputValueLabel>
            )}
            <RangeInputInput
              {...mergeOverrides(slotProps?.input)}
              {...(index === 0 ? attributes : ariaAttributes)}
              ref={range.inputRef(index)}
              index={index}
              orientation={orientation}
              id={index === 0 ? fc.id : undefined}
              name={name}
              min={min}
              max={max}
              step={step ?? 'any'}
              value={thumbValue}
              disabled={fc.disabled}
              aria-label={getAriaLabel?.(index) ?? ariaLabel}
              accessibilityLabel={field?.labelText}
              aria-labelledby={ariaLabelledby ?? fc.labelId}
              aria-describedby={ariaDescribedby ?? fc['aria-describedby']}
              aria-invalid={fc.error || undefined}
              aria-orientation={orientation}
              aria-valuemin={scale(min)}
              aria-valuemax={scale(max)}
              aria-valuenow={scaled}
              aria-valuetext={getAriaValueText?.(scaled, index)}
              onKey={range.handleKey}
              onValue={range.change}
            />
          </PlacedThumb>
        )
      })}
    </RangeInputRoot>
  )
}
