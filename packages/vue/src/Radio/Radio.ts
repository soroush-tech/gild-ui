import { computed, defineComponent, h, type SlotsType } from 'vue'
import { space } from '@soroush.tech/styled-system'
import {
  isRadioChecked,
  radioBaseStyles,
  radioColorStyles,
  radioIconClasses,
  radioIconShouldForwardProp,
  radioIconStyles,
  radioInputStyles,
  radioLabelShouldForwardProp,
  radioLabelStyles,
  radioShouldForwardProp,
} from '@gild-ui/shared/styles/Radio'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { useFormControl } from '../FormControl/useFormControl'
import { splitControlAttributes, useControlInput } from '../Checkbox/selectionControl'
import type { RadioEmits, RadioProps, RadioSlots } from './Radio.types'

// Glyph size comes from theme.icon - mapped over theme.sizes, so augmenting a
// size key forces the matching icon size to be supplied by the theme.

// ─── Default icons ────────────────────────────────────────────────────────────

const UncheckedIcon = () =>
  h(
    'svg',
    { viewBox: '0 0 18 18', width: '1em', height: '1em', fill: 'none', 'aria-hidden': 'true' },
    [h('circle', { cx: '9', cy: '9', r: '7.5', stroke: 'currentColor', 'stroke-width': '1.5' })]
  )

const CheckedIcon = () =>
  h('svg', { viewBox: '0 0 18 18', width: '1em', height: '1em', 'aria-hidden': 'true' }, [
    h('circle', {
      cx: '9',
      cy: '9',
      r: '7.5',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
    }),
    h('circle', { cx: '9', cy: '9', r: '4', fill: 'currentColor' }),
  ])

// ─── Styled sub-components ────────────────────────────────────────────────────

const HiddenInput = styled('input', { name: 'Radio', slot: 'input', label: 'RadioInput' })(
  radioInputStyles
)

const RadioIconWrapper = styled('span', {
  name: 'Radio',
  slot: 'icon',
  label: 'RadioIcon',
  shouldForwardProp: radioIconShouldForwardProp,
})(radioIconStyles)

// The label text: the control's color, unless the field has a text color of its own.
const RadioLabel = styled('span', {
  name: 'Radio',
  slot: 'label',
  label: 'RadioLabel',
  shouldForwardProp: radioLabelShouldForwardProp,
})(radioLabelStyles)

const RadioRoot = styled('label', {
  name: 'Radio',
  label: 'Radio',
  shouldForwardProp: radioShouldForwardProp,
  systemProps: [space],
})(radioBaseStyles, radioColorStyles)

// ─── Public component ─────────────────────────────────────────────────────────

/**
 * @description A radio: a native input no one sees, the icon of its state and its label. Radios of
 * one `name` are a group, which the browser keeps to one choice and moves through with the arrow
 * keys. `v-model` on each radio of a group holds the group's value: the radio whose `value` it is,
 * is checked, and choosing one sets it. Its field's state comes from the `FormControl` and `Form`
 * around it.
 */
export const Radio = defineComponent<RadioProps, RadioEmits, string, SlotsType<RadioSlots>>(
  (props, { attrs, emit, slots }) => {
    // Resolve form-field props through context (Form -> FormControl -> explicit). `color` is
    // resolved after them: the theme's `defaultProps`, else `'default'`; `error` has no visual here.
    const defaults = useDefaultProps('Radio')
    const field = useFormControl(() => ({
      id: props.id,
      disabled: props.disabled,
      required: props.required,
      size: props.size,
      textColor: props.textColor,
    }))
    // Unknown without `checked` and `v-model`: the browser's own state of the input decides.
    const checked = computed(() => isRadioChecked(props.checked, props.value, props.modelValue))
    const { input, restore } = useControlInput(() => checked.value)
    const onChange = (event: Event) => {
      emit('update:modelValue', props.value)
      emit('change', event)
      restore()
    }

    return () => {
      const { slotProps, style, inputProps } = props
      const fc = field.value
      // The `data-*` and `aria-*` attributes go to the input, the element with the role; the style
      // props place the label around it.
      const { input: inputAttributes, root } = splitControlAttributes(attrs)
      const describedBy =
        inputAttributes['aria-describedby'] ??
        inputProps?.['aria-describedby'] ??
        fc['aria-describedby']
      return h(
        RadioRoot,
        {
          color: props.color ?? fc.color ?? defaults.value.color ?? 'default',
          size: fc.size,
          disabled: fc.disabled,
          // The style props, and the attributes of the root, in the order they were given.
          ...root,
          ...mergeOverrides(slotProps?.root, { style, class: root.class }),
        },
        () =>
          [
            h(HiddenInput, {
              ...inputProps,
              ...mergeOverrides(slotProps?.input, { class: inputProps?.class }),
              ...inputAttributes,
              ref: input,
              type: 'radio',
              checked: checked.value,
              disabled: fc.disabled,
              id: fc.id,
              required: fc.required,
              name: props.name,
              value: props.value,
              onChange,
              'aria-describedby': describedBy,
            }),
            h(RadioIconWrapper, { size: fc.size, ...mergeOverrides(slotProps?.icon) }, () => [
              h('span', { class: radioIconClasses.unchecked }, slots.icon?.() ?? h(UncheckedIcon)),
              h(
                'span',
                { class: radioIconClasses.checked },
                slots.checkedIcon?.() ?? h(CheckedIcon)
              ),
            ]),
            slots.default &&
              h(
                RadioLabel,
                { textColor: fc.textColor, ...mergeOverrides(slotProps?.label) },
                slots.default
              ),
          ].filter(Boolean)
      )
    }
  },
  {
    name: 'Radio',
    inheritAttrs: false,
    props: {
      ...declare(
        'color',
        'textColor',
        'size',
        'id',
        'name',
        'value',
        'modelValue',
        'inputProps',
        'slotProps',
        'style'
      ),
      checked: flag,
      disabled: flag,
      required: flag,
    },
    emits: { change: () => true, 'update:modelValue': () => true },
    slots: {},
  }
)
