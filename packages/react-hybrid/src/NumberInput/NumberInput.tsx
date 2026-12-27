'use client'

import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { resolveNumberInput } from '@gild-ui/shared/logic/NumberInput'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import {
  getNumberInputMode,
  getNumberInputSpinIcon,
  numberInputContentShouldForwardProp,
  numberInputInputShouldForwardProp,
  numberInputShouldForwardProp,
  numberInputSpinShouldForwardProp,
  numberInputSystemProps,
} from '@gild-ui/shared/styles/NumberInput'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import {
  BaseInline,
  BasePressable,
  BaseText,
  BaseTextInput,
  BaseView,
  HiddenInput,
  keepFocusProps,
} from '../base'
import { alpha, useTheme } from '../engine/styleEngine'
import { FormControlContext } from '../FormControl/FormControlContext'
import { useFormControl } from '../FormControl/useFormControl'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { Icon } from '../Icon'
import { mergeOverrides, type SlotOverride } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  numberInputContentStyles,
  numberInputContentTextStyles,
  numberInputGlyphStyles,
  numberInputInputStyles,
  numberInputRootStyles,
  numberInputSpinButtonsStyles,
  numberInputSpinStyles,
  type NumberInputContentStyleProps,
  type NumberInputDividerProps,
  type NumberInputInputStyleProps,
  type NumberInputRootStyleProps,
  type NumberInputSpinStyleProps,
  type NumberInputToneProps,
} from './NumberInput.styles'
import { useHoldRepeat } from './useHoldRepeat'
import { useNumberInput } from '@gild-ui/react-core/NumberInput/hooks/useNumberInput'
import type { NumberInputProps } from '@gild-ui/react-core/NumberInput/NumberInput.types'

// The frame: the visible box with the border, which a phone tells of the field's focus (`focused`).
const NumberInputRoot = styled(BaseView, {
  name: 'NumberInput',
  label: 'NumberInput',
  shouldForwardProp: numberInputShouldForwardProp,
  systemProps: systemParsers(numberInputSystemProps),
})<NumberInputRootStyleProps & { focused?: boolean }>(...numberInputRootStyles)

const NumberInputInput = styled(BaseTextInput, {
  name: 'NumberInput',
  slot: 'input',
  label: 'NumberInputInput',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'color' &&
    prop !== 'textColor' &&
    numberInputInputShouldForwardProp(prop, isAttribute),
})<NumberInputInputStyleProps>(numberInputInputStyles)

const NumberInputContent = styled(BaseInline, {
  name: 'NumberInput',
  slot: 'content',
  label: 'NumberInputContent',
  shouldForwardProp: numberInputContentShouldForwardProp,
})<NumberInputContentStyleProps>(numberInputContentStyles)

// A text in the content, in the field's colour: a phone's text inherits none.
const NumberInputContentText = styled(BaseText, {
  label: 'NumberInputContentText',
  shouldForwardProp: createShouldForwardProp(['color', 'textColor']),
})<NumberInputToneProps>(numberInputContentTextStyles)

const dividerProps = createShouldForwardProp(['color', 'isError', 'isFocused'])

const NumberInputSpinButtons = styled(BaseInline, {
  name: 'NumberInput',
  slot: 'spinButtons',
  label: 'NumberInputSpinButtons',
  shouldForwardProp: dividerProps,
})<NumberInputDividerProps>(numberInputSpinButtonsStyles)

const spinProps = (prop: string, isAttribute: (name: string) => boolean) =>
  numberInputSpinShouldForwardProp(prop, isAttribute) &&
  !['isError', 'isFocused', 'isDisabled', 'divider'].includes(prop)

const NumberInputIncrement = styled(BasePressable, {
  name: 'NumberInput',
  slot: 'increment',
  label: 'NumberInputIncrement',
  shouldForwardProp: spinProps,
})<NumberInputSpinStyleProps>(...numberInputSpinStyles)

const NumberInputDecrement = styled(BasePressable, {
  name: 'NumberInput',
  slot: 'decrement',
  label: 'NumberInputDecrement',
  shouldForwardProp: spinProps,
})<NumberInputSpinStyleProps>(...numberInputSpinStyles)

// The glyph takes the frame's colour on the web, which it inherits.
const SpinGlyph = styled(Icon, { label: 'NumberInputSpinGlyph' })(numberInputGlyphStyles)

interface SpinButtonProps {
  direction: 1 | -1
  label?: string
  isSide: boolean
  isDisabled: boolean
  isError: boolean
  isFocused: boolean
  color: keyof Theme['palette']
  size: keyof Theme['sizes']
  /** The glyph's colour on a phone: the field's text colour, else `primary`. */
  iconColor: keyof Theme['text']
  onStep: (direction: 1 | -1) => void
  slot?: SlotOverride
}

/**
 * A step button: out of the tab order (the field's keys already step), the focus left in the field. A
 * press steps at once and, held, again; a press with none before it (a key's, or a screen reader's)
 * steps once.
 */
function SpinButton({
  direction,
  label,
  isSide,
  isDisabled,
  isError,
  isFocused,
  color,
  size,
  iconColor,
  onStep,
  slot,
}: Readonly<SpinButtonProps>) {
  const hold = useHoldRepeat(() => onStep(direction))
  // Whether the press that ends in this click already stepped.
  const isHeld = useRef(false)
  // A button that goes off under the press (the range's end) gets no release: the repeat ends here.
  const { stop } = hold
  useEffect(() => {
    if (isDisabled) stop()
  }, [isDisabled, stop])
  const Button = direction === 1 ? NumberInputIncrement : NumberInputDecrement
  // On a phone, pressed over a fingertip each way: across its width, and down its height, which holds a
  // glyph no smaller than the theme's least. Side by side, each grows round it; stacked, each grows away
  // from the other, so neither takes the other's presses.
  const theme = useTheme()
  const glyph = lengthInPoints(theme.icon.sm)
  const across = touchSlop(lengthInPoints(isSide ? theme.space[5] : theme.icon.lg), glyph)
  const away = TOUCH_TARGET - glyph
  const isUp = direction === 1
  const hitSlop = isSide ? across : { ...across, top: isUp ? away : 0, bottom: isUp ? 0 : away }
  return (
    <Button
      {...mergeOverrides(slot)}
      {...keepFocusProps}
      focusable={false}
      hitSlop={hitSlop}
      aria-label={label}
      disabled={isDisabled}
      isDisabled={isDisabled}
      color={color}
      isSide={isSide}
      isError={isError}
      isFocused={isFocused}
      divider={direction === 1 ? 'start' : 'end'}
      onPressIn={() => {
        isHeld.current = true
        hold.start()
      }}
      onPressOut={hold.stop}
      onClick={() => {
        if (!isHeld.current) onStep(direction)
        isHeld.current = false
      }}
    >
      <SpinGlyph name={getNumberInputSpinIcon(direction, isSide)} size={size} color={iconColor} />
    </Button>
  )
}

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number'

/**
 * A field for a number: a text field (so what is typed is the user's until it is settled) that reads
 * and writes the number in its locale, clamps it to `min` and `max`, and steps by the keys, the wheel,
 * a phone's screen reader and buttons that repeat while held. A `spinbutton`, so the number and its
 * range are announced; on the web a hidden input carries the number to a form. In a `FormControl` it
 * takes the field's size, color, error, disabled and required state, and its `FormLabel` names it. Its
 * props are `@gild-ui/react`'s.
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
  const field = useContext(FormControlContext)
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
  const tone = textColor ? theme.text[textColor] : theme.palette[color].main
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
  const number = useNumberInput({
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
  // A phone's frame reports no focus of its own: the field tells it.
  const [isFocused, setFocused] = useState(false)
  const shouldScrub = shouldScrubProp ?? dp.shouldScrubOnWheel ?? false

  const isSide = spinButtons === 'sides'
  const buttonProps = {
    isSide,
    color,
    isError: fc.error,
    isFocused,
    size: fc.size,
    iconColor: textColor ?? 'primary',
    onStep: number.stepBy,
  }
  const decrement = (
    <SpinButton
      direction={-1}
      label={decrementLabelProp ?? dp.decrementLabel}
      slot={slotProps?.decrement}
      isDisabled={!number.canDecrement}
      {...buttonProps}
    />
  )
  const increment = (
    <SpinButton
      direction={1}
      label={incrementLabelProp ?? dp.incrementLabel}
      slot={slotProps?.increment}
      isDisabled={!number.canIncrement}
      {...buttonProps}
    />
  )
  const content = (edge: 'start' | 'end', node: ReactNode) =>
    node != null && (
      <NumberInputContent {...mergeOverrides(slotProps?.content)} edge={edge} sizeToken={fc.size}>
        {isText(node) ? (
          <NumberInputContentText color={color} textColor={textColor}>
            {node}
          </NumberInputContentText>
        ) : (
          node
        )}
      </NumberInputContent>
    )

  return (
    <NumberInputRoot
      color={color}
      textColor={textColor}
      variant={variant}
      isError={fc.error}
      isDisabled={fc.disabled}
      isFullWidth={fc.fullWidth}
      isInField={field !== null}
      focused={isFocused}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {isSide && decrement}
      {content('start', startContent)}
      <NumberInputInput
        {...mergeOverrides(slotProps?.input)}
        {...attributes}
        type="text"
        role="spinbutton"
        inputMode={getNumberInputMode(min, step)}
        autoComplete="off"
        id={fc.id}
        value={number.text}
        placeholder={placeholder}
        placeholderTextColor={alpha(tone, 0.5)}
        autoFocus={autoFocus}
        disabled={fc.disabled}
        readOnly={readOnly}
        required={fc.required}
        sizeToken={fc.size}
        isCentered={isSide}
        color={color}
        textColor={textColor}
        aria-valuenow={number.value ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-describedby={ariaDescribedby ?? fc['aria-describedby']}
        aria-invalid={fc.error || undefined}
        // A phone has no `<label for>` and no `aria-describedby`: its screen reader names the field by
        // its FormLabel's text (and id) and reads its FormHelperText's text as a hint.
        accessibilityLabel={field?.labelText}
        accessibilityHint={field?.helperText}
        accessibilityLabelledBy={fc.labelId}
        // The field of a base text input: an `input` on the web, which a phone's text input stands for.
        onChange={(event: ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) =>
          number.handleChange(event)
        }
        onFocus={(_event: FocusEvent<HTMLInputElement & HTMLTextAreaElement>) => setFocused(true)}
        onBlur={(_event: FocusEvent<HTMLInputElement & HTMLTextAreaElement>) => {
          setFocused(false)
          number.handleBlur()
        }}
        // The keys: the web's, a phone's hardware keyboard's and its return key (Enter, which settles).
        onKeyDown={(event: KeyboardEvent<HTMLInputElement & HTMLTextAreaElement>) =>
          number.handleKeyDown(event)
        }
        onAdjust={number.stepBy}
        onWheelStep={shouldScrub ? number.stepBy : undefined}
      />
      {name !== undefined && !fc.disabled && <HiddenInput name={name} value={number.value ?? ''} />}
      {content('end', endContent)}
      {spinButtons === 'stacked' && (
        <NumberInputSpinButtons
          color={color}
          isError={fc.error}
          isFocused={isFocused}
          {...mergeOverrides(slotProps?.spinButtons)}
        >
          {increment}
          {decrement}
        </NumberInputSpinButtons>
      )}
      {isSide && increment}
    </NumberInputRoot>
  )
}
