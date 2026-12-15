import { defineComponent, h, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, flag, type Tag } from '../props'
import { mergeOverrides } from '../overrides'
import { useFormControl } from '../FormControl/useFormControl'
import { TextAreaAutoResize } from './TextAreaAutoResize'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  textInputInputStyles,
  textInputShouldForwardInputProp,
  textInputShouldForwardProp,
  textInputStyles,
  textInputSystemProps,
  textInputTextareaStyles,
} from '@gild-ui/shared/styles/TextInput'
import { themeDefault } from '@gild-ui/core/theme'
import type { TextInputEmits, TextInputProps } from './TextInput.types'

// --- Native elements ---

// The input, or the component of `inputComponent`. The native `size` (character width) conflicts with
// the visual size token: `size` drives the styles, and `inputSize` is what the element gets.
const InputBase = defineComponent(
  (props: { inputSize?: number; inputComponent?: Tag }, { attrs }) =>
    () =>
      h(props.inputComponent ?? 'input', { ...attrs, size: props.inputSize }),
  {
    name: 'InputBase',
    inheritAttrs: false,
    props: { inputSize: Number, inputComponent: { type: null } },
  }
)

const TextInputRoot = styled('div', {
  name: 'TextInput',
  label: 'TextInput',
  shouldForwardProp: textInputShouldForwardProp,
  systemProps: textInputSystemProps,
})(...textInputStyles)

const StyledInput = styled(InputBase, {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputInput',
})(...textInputInputStyles)

// Fixed-rows only - scrolls when content overflows.
const StyledTextarea = styled('textarea', {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputTextarea',
  shouldForwardProp: textInputShouldForwardInputProp,
})(...textInputTextareaStyles)

// Auto-grow - TextAreaAutoResize owns the resize behavior; style applied here.
const StyledAutoResizeTextarea = styled(TextAreaAutoResize, {
  name: 'TextInput',
  slot: 'input',
  label: 'TextInputTextarea',
  shouldForwardProp: textInputShouldForwardInputProp,
})(...textInputTextareaStyles)

/** The value of the field an event came from, which is the target of an `input` event. */
const valueOf = (event: Event) => {
  const { target } = event
  return target && 'value' in target && typeof target.value === 'string' ? target.value : ''
}

// --- Public component ---

export const TextInput = defineComponent<
  TextInputProps,
  TextInputEmits,
  string,
  SlotsType<Record<never, never>>
>(
  (props, { attrs, emit }) => {
    const theme = useTheme()
    // The field's state through the FormControl and Form around it: an explicit prop wins, then the
    // field, then the form. `color` keeps TextInput's own default, its domain being the palette.
    const field = useFormControl(() => ({
      id: props.id,
      error: props.error,
      disabled: props.disabled,
      required: props.required,
      size: props.size,
      fullWidth: props.fullWidth,
      color: props.color,
      textColor: props.textColor,
    }))
    return () => {
      const { class: className, style: _style, ...others } = attrs
      // The `data-*` and `aria-*` attributes go to the native element, the one the user types in; the
      // style props, `style` and `class` go to the frame, the visible box around it.
      const [attributes, otherAttributes] = splitAttributes(others)
      const { classes, components, inputProps, slotProps, multiline, rows, resize, minRows } = props
      const { value } = theme
      const fc = field.value
      const { size } = fc
      const color = fc.color ?? themeDefault(value, 'color', 'primary')
      // An own `type` or `placeholder` wins only when it is given: one left out keeps that of `inputProps`.
      const type = props.type ?? inputProps?.type ?? 'text'
      const isAutoResize = resize ?? false
      // rows > 1 implicitly enables multiline; rows === 1 stays as <input>
      const isMultiline = (multiline ?? false) || (rows !== undefined && Number(rows) > 1)
      const isTextarea = (isAutoResize || isMultiline) && (!type || type === 'text')
      const inputComponent = props.inputComponent ?? components?.Input

      const inputElProps = {
        ...inputProps,
        id: fc.id,
        name: props.name,
        disabled: fc.disabled,
        required: fc.required,
        autocomplete: props.autoComplete,
        autofocus: props.autoFocus,
        placeholder: props.placeholder ?? inputProps?.placeholder,
        readonly: props.readOnly,
        value: props.modelValue ?? props.value,
        onInput: (event: Event) => {
          emit('update:modelValue', valueOf(event))
          emit('change', event)
        },
        ...mergeOverrides(
          { class: inputProps?.class },
          { className: classes?.input },
          slotProps?.input
        ),
        ...attributes,
        type: isTextarea ? undefined : type,
        rows: isMultiline && rows !== undefined ? Number(rows) : undefined,
        size,
        'aria-describedby':
          attributes['aria-describedby'] ??
          inputProps?.['aria-describedby'] ??
          fc['aria-describedby'],
      }

      let inputElement = h(StyledInput, {
        inputComponent,
        // One character wide unless asked for more: the field is as wide as `theme.defaults.inputMinWidth`,
        // as every input is, not as wide as twenty characters of its font.
        inputSize: props.inputSize ?? (inputComponent ? undefined : 1),
        ...inputElProps,
      })
      if (isTextarea) {
        inputElement = isAutoResize
          ? h(StyledAutoResizeTextarea, {
              ...inputElProps,
              cols: 1,
              minRows: minRows ?? rows,
              maxRows: props.maxRows,
            })
          : h(StyledTextarea, { ...inputElProps, cols: 1 })
      }

      return h(
        TextInputRoot,
        {
          as: components?.Root,
          color,
          textColor: fc.textColor,
          variant: props.variant ?? themeDefault(value, 'inputVariant', 'default'),
          error: fc.error,
          disabled: fc.disabled,
          fullWidth: fc.fullWidth,
          borderRadius: props.borderRadius,
          ...mergeOverrides(slotProps?.root, {
            style: props.style,
            class: [classes?.root, className],
          }),
          // The style props, and the attributes of the root, in the order they were given.
          ...otherAttributes,
        },
        () => inputElement
      )
    }
  },
  {
    name: 'TextInput',
    inheritAttrs: false,
    props: {
      ...declare(
        'borderRadius',
        'autoComplete',
        'autoFocus',
        'classes',
        'components',
        'color',
        'textColor',
        'id',
        'inputComponent',
        'inputProps',
        'inputSize',
        'maxRows',
        'minRows',
        'name',
        'placeholder',
        'rows',
        'size',
        'type',
        'variant',
        'value',
        'modelValue',
        'slotProps',
        'style'
      ),
      disabled: flag,
      error: flag,
      fullWidth: flag,
      multiline: flag,
      readOnly: flag,
      required: flag,
      resize: flag,
    },
    emits: {
      change: () => true,
      'update:modelValue': () => true,
    },
    slots: {},
  }
)
