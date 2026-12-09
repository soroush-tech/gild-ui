import { defineComponent, h, ref, watch, type PropType, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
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
} from '@gild-ui/shared/styles/NumberInput'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides, type SlotOverride } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Icon } from '../Icon'
import { useFieldControl } from '../FormControl/useFieldControl'
import { useHoldRepeat } from './useHoldRepeat'
import { useNumberInput } from './useNumberInput'
import { useWheelStep } from './useWheelStep'
import type { NumberInputEmits, NumberInputProps, NumberInputSlots } from './NumberInput.types'

// --- Frame ---

const NumberInputRoot = styled('div', {
  name: 'NumberInput',
  label: 'NumberInput',
  shouldForwardProp: numberInputShouldForwardProp,
  systemProps: numberInputSystemProps,
})(...numberInputRootStyles)

const NumberInputInput = styled('input', {
  name: 'NumberInput',
  slot: 'input',
  label: 'NumberInputInput',
  shouldForwardProp: numberInputInputShouldForwardProp,
})(numberInputInputStyles)

// --- Content in the frame ---

const NumberInputContent = styled('span', {
  name: 'NumberInput',
  slot: 'content',
  label: 'NumberInputContent',
  shouldForwardProp: numberInputContentShouldForwardProp,
})(numberInputContentStyles)

// --- Step buttons ---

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
})(...numberInputIncrementStyles)

const NumberInputDecrement = styled('button', {
  name: 'NumberInput',
  slot: 'decrement',
  label: 'NumberInputDecrement',
  shouldForwardProp: numberInputSpinShouldForwardProp,
})(...numberInputDecrementStyles)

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
const SpinButton = defineComponent(
  (props: SpinButtonProps) => {
    const hold = useHoldRepeat(() => props.onStep(props.direction))
    // A button that goes off under the press - the range's end - gets no release: the repeat ends here.
    watch(
      () => props.isDisabled,
      (isDisabled) => {
        if (isDisabled) hold.stop()
      }
    )
    return () => {
      const { direction, isSide } = props
      return h(
        direction === 1 ? NumberInputIncrement : NumberInputDecrement,
        {
          ...mergeOverrides(props.slot),
          type: 'button',
          tabindex: -1,
          'aria-label': props.label,
          disabled: props.isDisabled,
          color: props.color,
          isSide,
          // The field keeps the focus; a press steps at once and, held, again.
          onMousedown: (event: MouseEvent) => event.preventDefault(),
          onPointerdown: (event: PointerEvent) => event.button === 0 && hold.start(),
          onPointerup: hold.stop,
          onPointerleave: hold.stop,
          onPointercancel: hold.stop,
          // A click with no press before it is a key's or assistive technology's.
          onClick: (event: MouseEvent) => event.detail === 0 && props.onStep(direction),
        },
        () =>
          h(Icon, {
            name: getNumberInputSpinIcon(direction, isSide),
            size: props.size,
            color: 'inherit',
          })
      )
    }
  },
  {
    name: 'NumberInputSpinButton',
    props: {
      direction: { type: Number as PropType<1 | -1>, required: true },
      label: String,
      isSide: { type: Boolean, required: true },
      isDisabled: { type: Boolean, required: true },
      color: { type: String as PropType<keyof Theme['palette']>, required: true },
      size: { type: String as PropType<keyof Theme['sizes']>, required: true },
      onStep: { type: Function as PropType<(direction: 1 | -1) => void>, required: true },
      slot: Object as PropType<SlotOverride>,
    },
  }
)

/**
 * @description A field for a number: a text input - so what is typed is the user's until it is
 * settled - that reads and writes the number in its locale, clamps it to `min`/`max`, and steps
 * by the arrow keys, Home/End, the wheel and buttons that repeat while held. A
 * `role="spinbutton"`, so the number and its range are announced; a hidden input carries the raw
 * number to a form. In a `FormControl` it takes the field's size, color, error, disabled and
 * required state, and its `FormLabel` targets the field. `v-model` is the number.
 */
export const NumberInput = defineComponent<
  NumberInputProps,
  NumberInputEmits,
  string,
  SlotsType<NumberInputSlots>
>(
  (props, { attrs, emit, slots }) => {
    const theme = useTheme()
    const defaults = useDefaultProps('NumberInput')
    // As in `@gild-ui/react`, the theme's default text color is not read.
    const { isInField, field } = useFieldControl(props, () => ({
      size: defaults.value.size,
      color: defaults.value.color,
    }))
    const step = () => props.step ?? defaults.value.step ?? 1
    const number = useNumberInput(() => ({
      value: props.modelValue === undefined ? props.value : props.modelValue,
      defaultValue: props.defaultValue,
      onChange: (value: number | null) => {
        emit('update:modelValue', value)
        emit('change', value)
      },
      onChangeCommitted: (value: number | null) => emit('changeCommitted', value),
      min: props.min,
      max: props.max,
      step: step(),
      smallStep: props.smallStep ?? defaults.value.smallStep ?? 0.1,
      largeStep: props.largeStep ?? defaults.value.largeStep ?? 10,
      format: props.format,
      locale: props.locale,
      shouldSnapOnStep: props.shouldSnapOnStep ?? defaults.value.shouldSnapOnStep ?? false,
      isFrozen: field.value.disabled || (props.readOnly ?? false),
    }))
    const input = ref<HTMLElement | null>(null)
    useWheelStep(
      input,
      () => props.shouldScrubOnWheel ?? defaults.value.shouldScrubOnWheel ?? false,
      (direction) => number.stepBy(direction)
    )
    const setInput = (element: unknown) => {
      input.value = element instanceof HTMLElement ? element : null
    }

    return () => {
      const fc = field.value
      const dp = defaults.value
      // The `data-*` and `aria-*` attributes go to the field, the element with the role; the style
      // props and `style` and `class` go to the frame, the visible box around it.
      const { class: className, style: _style, ...others } = attrs
      const [attributes, rest] = splitAttributes(others)
      const { slotProps, min, max, name } = props
      const color = fc.color ?? themeDefault(theme.value, 'color', 'primary')
      const variant =
        props.variant ?? dp.variant ?? themeDefault(theme.value, 'inputVariant', 'default')
      const spinButtons = props.spinButtons ?? dp.spinButtons ?? 'stacked'
      const isSide = spinButtons === 'sides'
      const { canIncrement, canDecrement } = number.stepState.value
      const buttonProps = { isSide, color, size: fc.size, onStep: number.stepBy }
      const decrement = () =>
        h(SpinButton, {
          direction: -1,
          label: props.decrementLabel ?? dp.decrementLabel,
          slot: slotProps?.decrement,
          isDisabled: !canDecrement,
          ...buttonProps,
        })
      const increment = () =>
        h(SpinButton, {
          direction: 1,
          label: props.incrementLabel ?? dp.incrementLabel,
          slot: slotProps?.increment,
          isDisabled: !canIncrement,
          ...buttonProps,
        })
      const content = (edge: 'start' | 'end', slot: NumberInputSlots['startContent']) =>
        slot &&
        h(
          NumberInputContent,
          { ...mergeOverrides(slotProps?.content), edge, sizeToken: fc.size },
          slot
        )
      const value = number.value.value

      return h(
        NumberInputRoot,
        {
          color,
          textColor: fc.textColor,
          variant,
          isError: fc.error,
          isDisabled: fc.disabled,
          isFullWidth: fc.fullWidth,
          isInField,
          ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
          ...rest,
        },
        () => [
          isSide && decrement(),
          content('start', slots.startContent),
          h(NumberInputInput, {
            ...mergeOverrides(slotProps?.input),
            ...attributes,
            ref: setInput,
            type: 'text',
            role: 'spinbutton',
            inputmode: getNumberInputMode(min, step()),
            autocomplete: 'off',
            id: fc.id,
            value: number.text.value,
            placeholder: props.placeholder,
            autofocus: props.autoFocus,
            disabled: fc.disabled,
            readonly: props.readOnly ?? false,
            required: fc.required,
            sizeToken: fc.size,
            isCentered: isSide,
            'aria-valuenow': value ?? undefined,
            'aria-valuemin': min,
            'aria-valuemax': max,
            'aria-describedby': attributes['aria-describedby'] ?? fc['aria-describedby'],
            'aria-invalid': fc.error || undefined,
            onInput: number.handleInput,
            onBlur: number.handleBlur,
            onKeydown: number.handleKeydown,
          }),
          name !== undefined &&
            h('input', { type: 'hidden', name, value: value ?? '', disabled: fc.disabled }),
          content('end', slots.endContent),
          spinButtons === 'stacked' &&
            h(NumberInputSpinButtons, mergeOverrides(slotProps?.spinButtons), () => [
              increment(),
              decrement(),
            ]),
          isSide && increment(),
        ]
      )
    }
  },
  {
    name: 'NumberInput',
    inheritAttrs: false,
    props: {
      ...declare(
        'value',
        'modelValue',
        'defaultValue',
        'min',
        'max',
        'step',
        'smallStep',
        'largeStep',
        'format',
        'locale',
        'spinButtons',
        'incrementLabel',
        'decrementLabel',
        'variant',
        'size',
        'color',
        'textColor',
        'name',
        'id',
        'placeholder',
        'slotProps',
        'style'
      ),
      shouldSnapOnStep: flag,
      shouldScrubOnWheel: flag,
      error: flag,
      disabled: flag,
      readOnly: flag,
      required: flag,
      fullWidth: flag,
      autoFocus: flag,
    },
    emits: {
      change: () => true,
      changeCommitted: () => true,
      'update:modelValue': () => true,
    },
    slots: {},
  }
)
