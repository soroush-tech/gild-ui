'use client'

import { useContext, useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { FormControlContext } from '@gild-ui/react-core/FormControl/FormControlContext'
import { Icon } from '../Icon'
import { mergeOverrides, type SlotOverride } from '@gild-ui/react-core/style/overrides'
import { themeDefault } from '@gild-ui/core/theme'
import {
  getNumberInputMode,
  getNumberInputSpinIcon,
  numberInputContentShouldForwardProp,
  numberInputContentStyles,
  numberInputDecrementStyles,
  numberInputIncrementStyles,
  numberInputInputShouldForwardProp,
  numberInputInputStyles,
  numberInputRootStyles,
  numberInputShouldForwardProp,
  numberInputSpinButtonsStyles,
  numberInputSpinShouldForwardProp,
  numberInputSystemProps,
  type NumberInputContentStyleProps,
  type NumberInputInputStyleProps,
  type NumberInputRootStyleProps,
  type NumberInputSpinStyleProps,
} from '@gild-ui/shared/styles/NumberInput'
import { useHoldRepeat } from '@gild-ui/react-core/NumberInput/hooks/useHoldRepeat'
import { useNumberInput } from '@gild-ui/react-core/NumberInput/hooks/useNumberInput'
import { resolveNumberInput } from '@gild-ui/shared/logic/NumberInput'
import { useWheelStep } from './hooks/useWheelStep'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import type { NumberInputProps } from '@gild-ui/react-core/NumberInput/NumberInput.types'

export type { NumberInputProps } from '@gild-ui/react-core/NumberInput/NumberInput.types'

// ─── Frame ────────────────────────────────────────────────────────────────────

const NumberInputRoot = styled('div', {
  name: 'NumberInput',
  label: 'NumberInput',
  shouldForwardProp: numberInputShouldForwardProp,
  systemProps: numberInputSystemProps,
})<NumberInputRootStyleProps>(...numberInputRootStyles)

const NumberInputInput = styled('input', {
  name: 'NumberInput',
  slot: 'input',
  label: 'NumberInputInput',
  shouldForwardProp: numberInputInputShouldForwardProp,
})<NumberInputInputStyleProps>(numberInputInputStyles)

// ─── Content in the frame ─────────────────────────────────────────────────────

const NumberInputContent = styled('span', {
  name: 'NumberInput',
  slot: 'content',
  label: 'NumberInputContent',
  shouldForwardProp: numberInputContentShouldForwardProp,
})<NumberInputContentStyleProps>(numberInputContentStyles)

// ─── Step buttons ─────────────────────────────────────────────────────────────

const NumberInputSpinButtons = styled('span', {
  name: 'NumberInput',
  slot: 'spinButtons',
  label: 'NumberInputSpinButtons',
})(numberInputSpinButtonsStyles)

const NumberInputIncrement = styled('button', {
  name: 'NumberInput',
  slot: 'increment',
  label: 'NumberInputIncrement',
  shouldForwardProp: numberInputSpinShouldForwardProp,
})<NumberInputSpinStyleProps>(...numberInputIncrementStyles)

const NumberInputDecrement = styled('button', {
  name: 'NumberInput',
  slot: 'decrement',
  label: 'NumberInputDecrement',
  shouldForwardProp: numberInputSpinShouldForwardProp,
})<NumberInputSpinStyleProps>(...numberInputDecrementStyles)

interface SpinButtonProps {
  direction: 1 | -1
  label?: string
  isSide: boolean
  isDisabled: boolean
  color: keyof Theme['palette']
  size: keyof Theme['sizes']
  onStep: (direction: 1 | -1) => void
  slot?: SlotOverride
}

// Out of the tab order - the arrow keys already step - and held, it repeats.
function SpinButton({
  direction,
  label,
  isSide,
  isDisabled,
  color,
  size,
  onStep,
  slot,
}: Readonly<SpinButtonProps>) {
  const hold = useHoldRepeat(() => onStep(direction))
  // A button that goes off under the press - the range's end - gets no release: the repeat ends here.
  const { stop } = hold
  useEffect(() => {
    if (isDisabled) stop()
  }, [isDisabled, stop])
  const Button = direction === 1 ? NumberInputIncrement : NumberInputDecrement
  return (
    <Button
      {...slot}
      type="button"
      tabIndex={-1}
      aria-label={label}
      disabled={isDisabled}
      color={color}
      isSide={isSide}
      // The field keeps the focus; a press steps at once and, held, again.
      onMouseDown={(event: MouseEvent) => event.preventDefault()}
      onPointerDown={(event: PointerEvent) => event.button === 0 && hold.start()}
      onPointerUp={hold.stop}
      onPointerLeave={hold.stop}
      onPointerCancel={hold.stop}
      // A click with no press before it is a key's or assistive technology's.
      onClick={(event: MouseEvent) => event.detail === 0 && onStep(direction)}
    >
      <Icon name={getNumberInputSpinIcon(direction, isSide)} size={size} color="inherit" />
    </Button>
  )
}

/**
 * @description A field for a number: a text input - so what is typed is the user's until it is
 * settled - that reads and writes the number in its locale, clamps it to `min`/`max`, and steps
 * by the arrow keys, Home/End, the wheel and buttons that repeat while held. A
 * `role="spinbutton"`, so the number and its range are announced; a hidden input carries the raw
 * number to a form. In a `FormControl` it takes the field's size, color, error, disabled and
 * required state, and its `FormLabel` targets the field.
 */
export function NumberInput({
  value,
  defaultValue,
  onChange,
  onChangeCommitted,
  min,
  max,
  step: stepProp,
  smallStep: smallStepProp,
  largeStep: largeStepProp,
  format,
  locale,
  shouldSnapOnStep: shouldSnapProp,
  shouldScrubOnWheel: shouldScrubProp,
  spinButtons: spinButtonsProp,
  incrementLabel: incrementLabelProp,
  decrementLabel: decrementLabelProp,
  variant: variantProp,
  size: sizeProp,
  color: colorProp,
  textColor: textColorProp,
  error: errorProp,
  disabled: disabledProp,
  readOnly = false,
  required: requiredProp,
  fullWidth: fullWidthProp,
  name,
  id: idProp,
  placeholder,
  autoFocus,
  startContent,
  endContent,
  className,
  style,
  slotProps,
  'aria-describedby': ariaDescribedby,
  ...others
}: Readonly<NumberInputProps>) {
  // The `data-*` and `aria-*` attributes go to the field, the element with the role; the style props
  // and `style` and `className` go to the frame, the visible box around it.
  const [attributes, rest] = splitAttributes(others)
  const theme = useTheme()
  const dp = useDefaultProps('NumberInput')
  const isInField = useContext(FormControlContext) !== null
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp ?? dp.size,
    fullWidth: fullWidthProp,
    color: colorProp ?? dp.color,
    textColor: textColorProp,
  })
  const color = fc.color ?? themeDefault(theme, 'color', 'primary')
  // Left undefined so the value falls back to the accent color's `main`.
  const textColor = fc.textColor
  const { variant, spinButtons, step, smallStep, largeStep, shouldSnapOnStep } = resolveNumberInput(
    theme,
    {
      variant: variantProp,
      spinButtons: spinButtonsProp,
      step: stepProp,
      smallStep: smallStepProp,
      largeStep: largeStepProp,
      shouldSnapOnStep: shouldSnapProp,
    },
    dp
  )
  const isFrozen = fc.disabled || readOnly

  const field = useNumberInput({
    value,
    defaultValue,
    onChange,
    onChangeCommitted,
    min,
    max,
    step,
    smallStep,
    largeStep,
    format,
    locale,
    shouldSnapOnStep,
    isFrozen,
  })
  const inputRef = useRef<HTMLInputElement>(null)
  useWheelStep(inputRef, shouldScrubProp ?? dp.shouldScrubOnWheel ?? false, field.stepBy)

  const isSide = spinButtons === 'sides'
  const buttonProps = { isSide, color, size: fc.size, onStep: field.stepBy }
  const decrement = (
    <SpinButton
      direction={-1}
      label={decrementLabelProp ?? dp.decrementLabel}
      slot={slotProps?.decrement}
      isDisabled={!field.canDecrement}
      {...buttonProps}
    />
  )
  const increment = (
    <SpinButton
      direction={1}
      label={incrementLabelProp ?? dp.incrementLabel}
      slot={slotProps?.increment}
      isDisabled={!field.canIncrement}
      {...buttonProps}
    />
  )
  // Whole numbers from 0 up need no decimal point or minus on a touch keyboard.
  const inputMode = getNumberInputMode(min, step)

  return (
    <NumberInputRoot
      color={color}
      textColor={textColor}
      variant={variant}
      isError={fc.error}
      isDisabled={fc.disabled}
      isFullWidth={fc.fullWidth}
      isInField={isInField}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {isSide && decrement}
      {startContent != null && (
        <NumberInputContent {...slotProps?.content} edge="start" sizeToken={fc.size}>
          {startContent}
        </NumberInputContent>
      )}
      <NumberInputInput
        {...slotProps?.input}
        {...attributes}
        ref={inputRef}
        type="text"
        role="spinbutton"
        inputMode={inputMode}
        autoComplete="off"
        id={fc.id}
        value={field.text}
        placeholder={placeholder}
        autoFocus={autoFocus}
        disabled={fc.disabled}
        readOnly={readOnly}
        required={fc.required}
        sizeToken={fc.size}
        isCentered={isSide}
        aria-valuenow={field.value ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-describedby={ariaDescribedby ?? fc['aria-describedby']}
        aria-invalid={fc.error || undefined}
        onChange={field.handleChange}
        onBlur={field.handleBlur}
        onKeyDown={field.handleKeyDown}
      />
      {name !== undefined && (
        <input type="hidden" name={name} value={field.value ?? ''} disabled={fc.disabled} />
      )}
      {endContent != null && (
        <NumberInputContent {...slotProps?.content} edge="end" sizeToken={fc.size}>
          {endContent}
        </NumberInputContent>
      )}
      {spinButtons === 'stacked' && (
        <NumberInputSpinButtons {...slotProps?.spinButtons}>
          {increment}
          {decrement}
        </NumberInputSpinButtons>
      )}
      {isSide && increment}
    </NumberInputRoot>
  )
}
