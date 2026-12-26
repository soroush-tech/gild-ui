import { useEffect, useState, type ReactNode } from 'react'
import type { PressableProps, TextInputProps } from 'react-native'
import { alpha, at, state } from '@umber-style/react-native'
import { space, system } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  getNumberInputMode,
  getNumberInputSpinIcon,
  numberInputShouldForwardProp,
} from '@gild-ui/shared/styles/NumberInput'
import type { NumberInputVariant } from '@gild-ui/shared/props/NumberInput'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides, type SlotOverride } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useFormControl } from '@gild-ui/react-core/FormControl/useFormControl'
import { useHoldRepeat } from '@gild-ui/react-core/NumberInput/hooks/useHoldRepeat'
import { useNumberInput } from '@gild-ui/react-core/NumberInput/hooks/useNumberInput'
import { resolveNumberInput } from '@gild-ui/shared/logic/NumberInput'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import { Icon } from '../Icon'
import { fieldBorderColor, fieldSurface } from '../TextInput/fieldSurface'
import type { NumberInputProps } from '@gild-ui/react-core/NumberInput/NumberInput.types'

// The phone's NumberInput, over the same props as the web's: a `View` for the frame (its border, its
// background, its focus color) around the platform's `TextInput`, on a numeric keyboard, and step
// buttons that are platform `Pressable`s, repeating while held. The field is a spinbutton to the screen
// reader, with its number and range, which steps it by the increment and decrement actions. The state
// and the parsing are the web's (`useNumberInput`). A phone has no wheel and no arrow keys:
// `shouldScrubOnWheel` is accepted and not used; Enter (the keyboard's submit) settles the number, as
// a blur does.

interface RootProps {
  color: keyof Theme['palette']
  variant: NumberInputVariant
  isError: boolean
  isDisabled: boolean
  isFullWidth: boolean
  /** Whether the field has the focus: the frame is told, as it reports no focus of its own. */
  focused: boolean
}

const rootStyles = ({
  theme,
  color,
  variant,
  isError,
  isFullWidth,
  isDisabled,
}: RootProps & { theme: StyleTheme }) =>
  ({
    flexDirection: 'row',
    alignItems: 'stretch',
    ...fieldSurface(theme, variant, fieldBorderColor(theme, color, isError, 'light')),
    ...(isFullWidth ? { width: '100%' } : {}),
    ...(isDisabled ? { opacity: 0.5 } : {}),
    ...at(state('focused'), { borderColor: fieldBorderColor(theme, color, isError, 'main') }),
  }) as const

const NumberInputRoot = styled('div', {
  name: 'NumberInput',
  label: 'NumberInput',
  shouldForwardProp: (prop: string) => numberInputShouldForwardProp(prop) && prop !== 'focused',
  systemProps: [space, system({ width: true, minWidth: true, maxWidth: true })],
})<RootProps>(
  // Named here, so the frame keeps the focus the field tells it of (see `rootStyles`).
  at(state('focused'), {}),
  rootStyles
)

/** What the platform's text input takes that the web's input does not. */
type NativeInputProps = Pick<
  TextInputProps,
  'placeholderTextColor' | 'accessibilityActions' | 'onAccessibilityAction' | 'onSubmitEditing'
>

interface InputStyle extends NativeInputProps {
  sizeToken: keyof Theme['sizes']
  isCentered: boolean
  tone: string
}

const NumberInputInput = styled('input', {
  name: 'NumberInput',
  slot: 'input',
  label: 'NumberInputInput',
  shouldForwardProp: (prop: string) => !['sizeToken', 'isCentered', 'tone'].includes(prop),
})<InputStyle>(({ theme, sizeToken, isCentered, tone }) => {
  const s = theme.sizes[sizeToken]
  return {
    flex: 1,
    minWidth: 0,
    textAlign: isCentered ? 'center' : 'left',
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    color: tone,
  }
})

interface ContentStyle {
  edge: 'start' | 'end'
  sizeToken: keyof Theme['sizes']
}

// An icon before the number, a unit or a button after it: the room at the frame's edge that the
// field has on its own side.
const NumberInputContent = styled('div', {
  name: 'NumberInput',
  slot: 'content',
  label: 'NumberInputContent',
  shouldForwardProp: (prop: string) => prop !== 'edge' && prop !== 'sizeToken',
})<ContentStyle>(({ theme, edge, sizeToken }) => {
  const s = theme.sizes[sizeToken]
  return {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: theme.space[0.5],
    ...(edge === 'start'
      ? { paddingStart: theme.space[s.paddingLeft] }
      : { paddingEnd: theme.space[s.paddingRight] }),
  }
})

// A text in the content is in the field's color, as it inherits it on the web.
const ContentText = styled('span', {
  name: 'NumberInput',
  label: 'NumberInputContentText',
  shouldForwardProp: (prop: string) => prop !== 'tone',
})<{ tone: string }>(({ tone }) => ({ color: tone }))

const NumberInputSpinButtons = styled('div', {
  name: 'NumberInput',
  slot: 'spinButtons',
  label: 'NumberInputSpinButtons',
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'column',
  borderStartWidth: theme.borderWidths.thin,
  borderStyle: 'solid',
  borderColor: theme.border.light,
}))

interface SpinStyle extends Pick<PressableProps, 'onPressIn' | 'onPressOut' | 'hitSlop'> {
  color: keyof Theme['palette']
  isSide: boolean
  edge?: 'borderStartWidth' | 'borderEndWidth'
}

const spinStyles = ({ theme, color, isSide, edge }: SpinStyle & { theme: StyleTheme }) => ({
  alignItems: 'center',
  justifyContent: 'center',
  flex: isSide ? 0 : 1,
  minWidth: isSide ? theme.space[5] : theme.icon.lg,
  ...(isSide && edge
    ? { [edge]: theme.borderWidths.thin, borderStyle: 'solid', borderColor: theme.border.light }
    : {}),
  ...at(state('pressed'), { backgroundColor: alpha(theme.palette[color].main, 0.12) }),
  ...at(state('disabled'), { opacity: 0.4 }),
})

const spinProps = (prop: string) => !['color', 'isSide', 'edge'].includes(prop)

const NumberInputIncrement = styled('button', {
  name: 'NumberInput',
  slot: 'increment',
  label: 'NumberInputIncrement',
  shouldForwardProp: spinProps,
})<SpinStyle>(spinStyles)

const NumberInputDecrement = styled('button', {
  name: 'NumberInput',
  slot: 'decrement',
  label: 'NumberInputDecrement',
  shouldForwardProp: spinProps,
})<SpinStyle>(spinStyles)

interface SpinButtonProps {
  direction: 1 | -1
  label?: string
  isSide: boolean
  isDisabled: boolean
  color: keyof Theme['palette']
  size: keyof Theme['sizes']
  iconColor: keyof Theme['text']
  onStep: (direction: 1 | -1) => void
  slot?: SlotOverride
}

// A press steps at once and, held, again; the screen reader steps the field itself.
function SpinButton({
  direction,
  label,
  isSide,
  isDisabled,
  color,
  size,
  iconColor,
  onStep,
  slot,
}: Readonly<SpinButtonProps>) {
  const hold = useHoldRepeat(() => onStep(direction))
  const theme = useTheme()
  // Pressed over a fingertip each way: across its width, and down its height, which holds a glyph no
  // smaller than the theme's least. Side by side, each grows round it; stacked, each grows away from the
  // other, so neither takes the other's presses.
  const glyph = lengthInPoints(theme.icon.sm)
  const across = touchSlop(lengthInPoints(isSide ? theme.space[5] : theme.icon.lg), glyph)
  const away = TOUCH_TARGET - glyph
  const isUp = direction === 1
  const hitSlop = isSide ? across : { ...across, top: isUp ? away : 0, bottom: isUp ? 0 : away }
  // A button that goes off under the press - the range's end - gets no release: the repeat ends here.
  const { stop } = hold
  useEffect(() => {
    if (isDisabled) stop()
  }, [isDisabled, stop])
  const Button = direction === 1 ? NumberInputIncrement : NumberInputDecrement
  return (
    <Button
      {...mergeOverrides(slot)}
      role="button"
      aria-label={label}
      disabled={isDisabled}
      color={color}
      isSide={isSide}
      edge={direction === 1 ? 'borderStartWidth' : 'borderEndWidth'}
      hitSlop={hitSlop}
      onPressIn={hold.start}
      onPressOut={hold.stop}
    >
      <Icon name={getNumberInputSpinIcon(direction, isSide)} size={size} color={iconColor} />
    </Button>
  )
}

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number'

/**
 * @description A field for a number, on a numeric keyboard: what is typed is the user's until it is
 * settled, read and written in its locale, clamped to `min`/`max`, and stepped by buttons that
 * repeat while held. A spinbutton to the screen reader, which steps it by its actions. In a
 * `FormControl` it takes the field's size, color, error, disabled and required state, and is named
 * by its `FormLabel`.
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
  // No wheel on a phone: accepted and not used.
  shouldScrubOnWheel: _shouldScrubOnWheel,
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
  // No form submits a phone's field: accepted and not used.
  name: _name,
  id: idProp,
  placeholder,
  autoFocus,
  startContent,
  endContent,
  className,
  style,
  slotProps,
  ...others
}: Readonly<NumberInputProps>) {
  // The `data-*` and `aria-*` attributes go to the field, the element with the role (`data-testid` is
  // its `testID`); the style props and `style` go to the frame, the visible box around it.
  const [attributes, rest] = splitAttributes(others)
  const theme = useTheme()
  const dp = useDefaultProps('NumberInput')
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
  const tone = fc.textColor ? theme.text[fc.textColor] : theme.palette[color].main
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
  const [isFocused, setFocused] = useState(false)

  const isSide = spinButtons === 'sides'
  const buttonProps = {
    isSide,
    color,
    size: fc.size,
    iconColor: fc.textColor ?? 'primary',
    onStep: field.stepBy,
  }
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
  const content = (edge: 'start' | 'end', node: ReactNode) =>
    node != null && (
      <NumberInputContent {...mergeOverrides(slotProps?.content)} edge={edge} sizeToken={fc.size}>
        {isText(node) ? <ContentText tone={tone}>{node}</ContentText> : node}
      </NumberInputContent>
    )

  return (
    <NumberInputRoot
      color={color}
      variant={variant}
      isError={fc.error}
      isDisabled={fc.disabled}
      isFullWidth={fc.fullWidth}
      focused={isFocused}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {isSide && decrement}
      {content('start', startContent)}
      <NumberInputInput
        {...mergeOverrides(slotProps?.input)}
        role="spinbutton"
        // A numeric keyboard; whole numbers from 0 up need no decimal point or minus, as on the web.
        type="number"
        inputMode={getNumberInputMode(min, step)}
        id={fc.id}
        value={field.text}
        placeholder={placeholder}
        placeholderTextColor={alpha(tone, 0.5)}
        autoFocus={autoFocus}
        disabled={fc.disabled}
        readOnly={readOnly}
        sizeToken={fc.size}
        isCentered={isSide}
        tone={tone}
        aria-valuenow={field.value ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-required={fc.required || undefined}
        aria-invalid={fc.error || undefined}
        aria-labelledby={fc.labelId}
        aria-describedby={fc['aria-describedby']}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) =>
          field.stepBy(event.nativeEvent.actionName === 'increment' ? 1 : -1)
        }
        {...attributes}
        onChange={field.handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false)
          field.handleBlur()
        }}
        onSubmitEditing={field.handleBlur}
      />
      {content('end', endContent)}
      {spinButtons === 'stacked' && (
        <NumberInputSpinButtons {...mergeOverrides(slotProps?.spinButtons)}>
          {increment}
          {decrement}
        </NumberInputSpinButtons>
      )}
      {isSide && increment}
    </NumberInputRoot>
  )
}
