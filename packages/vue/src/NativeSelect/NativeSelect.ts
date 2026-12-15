import { defineComponent, h, ref, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  nativeSelectDefault,
  nativeSelectIconStyles,
  nativeSelectSelectStyles,
  nativeSelectShouldForwardProp,
  nativeSelectShouldForwardSelectProp,
  nativeSelectStyles,
  nativeSelectSystemProps,
  nativeSelectValueOf,
} from '@gild-ui/shared/styles/NativeSelect'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { Icon } from '../Icon'
import { useFormControl } from '../FormControl/useFormControl'
import type { NativeSelectEmits, NativeSelectProps, NativeSelectSlots } from './NativeSelect.types'

// --- Root ---

const NativeSelectRoot = styled('div', {
  name: 'NativeSelect',
  label: 'NativeSelect',
  shouldForwardProp: nativeSelectShouldForwardProp,
  systemProps: nativeSelectSystemProps,
})(...nativeSelectStyles)

// --- Native select ---

const StyledNativeSelect = styled('select', {
  name: 'NativeSelect',
  slot: 'select',
  label: 'NativeSelectSelect',
  shouldForwardProp: nativeSelectShouldForwardSelectProp,
})(...nativeSelectSelectStyles)

const DropdownIcon = styled(Icon, {
  name: 'NativeSelect',
  slot: 'icon',
  label: 'NativeSelectIcon',
})(nativeSelectIconStyles)

/**
 * A styled native `<select>`: its `options` as `<option>`s, a dropdown icon, and the field state of
 * the `FormControl` and `Form` around it, as `TextInput` takes it. `v-model` is the chosen option's
 * value, a number staying a number.
 */
export const NativeSelect = defineComponent<
  NativeSelectProps,
  NativeSelectEmits,
  string,
  SlotsType<NativeSelectSlots>
>(
  (props, { attrs, emit }) => {
    const theme = useTheme()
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
    // The choice while it is uncontrolled: its default, or - with a placeholder - the placeholder.
    const own = ref(
      nativeSelectDefault(props.modelValue ?? props.value, props.defaultValue, props.placeholder)
    )

    // The DOM casts option values to strings - map back to the option's original
    // value so numeric options round-trip as numbers.
    const handleChange = (event: Event) => {
      const next = nativeSelectValueOf(props.options, (event.target as HTMLSelectElement).value)
      own.value = next
      emit('update:modelValue', next)
      emit('change', next)
    }

    return () => {
      const fc = field.value
      // The `data-*` and `aria-*` attributes go to the `<select>`, the element the user works; the
      // style props, `style` and `class` go to the frame, the visible box around it.
      const { class: className, style: _style, ...others } = attrs
      const [attributes, spaceProps] = splitAttributes(others)
      const { options, placeholder, selectProps, iconProps, slotProps, bg } = props
      const color = fc.color ?? themeDefault(theme.value, 'color', 'primary')
      const variant = props.variant ?? themeDefault(theme.value, 'inputVariant', 'default')
      // The chosen option is marked `selected`, as the web's server marks it: the select has no value
      // attribute of its own.
      const chosen = props.modelValue ?? props.value ?? own.value
      const isChosen = (value: string | number) =>
        chosen !== undefined && String(value) === String(chosen)

      return h(
        NativeSelectRoot,
        {
          color,
          textColor: fc.textColor,
          bg,
          variant,
          error: fc.error,
          disabled: fc.disabled,
          fullWidth: fc.fullWidth,
          borderRadius: props.borderRadius,
          ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
          ...spaceProps,
        },
        () => [
          h(
            StyledNativeSelect,
            {
              ...selectProps,
              ...mergeOverrides({ class: selectProps?.class }, slotProps?.select),
              ...attributes,
              id: fc.id,
              name: props.name,
              disabled: fc.disabled,
              required: fc.required,
              sizeToken: fc.size,
              bg,
              textColor: fc.textColor,
              accent: color,
              onChange: handleChange,
              'aria-describedby':
                attributes['aria-describedby'] ??
                selectProps?.['aria-describedby'] ??
                fc['aria-describedby'],
            },
            () => [
              placeholder !== undefined &&
                h(
                  'option',
                  { value: '', disabled: true, hidden: true, selected: isChosen('') },
                  placeholder
                ),
              ...options.map((option) =>
                h(
                  'option',
                  {
                    key: String(option.value),
                    value: String(option.value),
                    selected: isChosen(option.value),
                  },
                  option.label
                )
              ),
            ]
          ),
          h(DropdownIcon, {
            name: props.iconName ?? 'expand_more',
            size: fc.size,
            color: 'inherit',
            ...iconProps,
            ...mergeOverrides(
              { class: iconProps?.class, style: iconProps?.style },
              slotProps?.icon
            ),
          }),
        ]
      )
    }
  },
  {
    name: 'NativeSelect',
    inheritAttrs: false,
    props: {
      options: null,
      ...declare(
        'value',
        'modelValue',
        'defaultValue',
        'placeholder',
        'borderRadius',
        'color',
        'textColor',
        'bg',
        'iconName',
        'iconProps',
        'selectProps',
        'id',
        'name',
        'size',
        'variant',
        'slotProps',
        'style'
      ),
      disabled: flag,
      error: flag,
      fullWidth: flag,
      required: flag,
    },
    emits: {
      change: () => true,
      'update:modelValue': () => true,
    },
    slots: {},
  }
)
