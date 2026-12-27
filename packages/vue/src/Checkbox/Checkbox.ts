import { computed, defineComponent, h, ref, watchPostEffect, type SlotsType } from 'vue'
import { space } from '@soroush.tech/styled-system'
import {
  checkboxBaseStyles,
  checkboxColorStyles,
  checkboxFullWidthStyles,
  checkboxIconClasses,
  checkboxIconShouldForwardProp,
  checkboxIconStyles,
  checkboxInputStyles,
  checkboxLabelShouldForwardProp,
  checkboxLabelStyles,
  checkboxShouldForwardProp,
} from '@gild-ui/shared/styles/Checkbox'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { useFormControl } from '../FormControl/useFormControl'
import { isEventChecked, splitControlAttributes, useControlInput } from './selectionControl'
import type { CheckboxEmits, CheckboxProps, CheckboxSlots } from './Checkbox.types'

// Glyph size comes from theme.icon - mapped over theme.sizes, so augmenting a
// size key forces the matching icon size to be supplied by the theme.

// ─── Default icons ────────────────────────────────────────────────────────────

const UncheckedIcon = () =>
  h(
    'svg',
    { viewBox: '0 0 18 18', width: '1em', height: '1em', fill: 'none', 'aria-hidden': 'true' },
    [
      h('rect', {
        x: '1.5',
        y: '1.5',
        width: '15',
        height: '15',
        rx: '2.5',
        stroke: 'currentColor',
        'stroke-width': '1.5',
      }),
    ]
  )

const CheckedIcon = () =>
  h('svg', { viewBox: '0 0 18 18', width: '1em', height: '1em', 'aria-hidden': 'true' }, [
    h('rect', { width: '18', height: '18', rx: '3', fill: 'currentColor' }),
    h('path', {
      class: checkboxIconClasses.mark,
      d: 'M4.5 9L7.5 12L13.5 6',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      fill: 'none',
    }),
  ])

const IndeterminateIcon = () =>
  h('svg', { viewBox: '0 0 18 18', width: '1em', height: '1em', 'aria-hidden': 'true' }, [
    h('rect', { width: '18', height: '18', rx: '3', fill: 'currentColor' }),
    h('rect', {
      class: checkboxIconClasses.mark,
      x: '4.5',
      y: '8.1',
      width: '9',
      height: '1.8',
      rx: '0.9',
    }),
  ])

// ─── Styled sub-components ────────────────────────────────────────────────────

const HiddenInput = styled('input', {
  name: 'Checkbox',
  slot: 'input',
  label: 'CheckboxInput',
})(checkboxInputStyles)

const CheckboxIconWrapper = styled('span', {
  name: 'Checkbox',
  slot: 'icon',
  label: 'CheckboxIcon',
  shouldForwardProp: checkboxIconShouldForwardProp,
})(checkboxIconStyles)

// The label text: the control's color, unless the field has a text color of its own.
const CheckboxLabel = styled('span', {
  name: 'Checkbox',
  slot: 'label',
  label: 'CheckboxLabel',
  shouldForwardProp: checkboxLabelShouldForwardProp,
})(checkboxLabelStyles)

const CheckboxRoot = styled('label', {
  name: 'Checkbox',
  label: 'Checkbox',
  shouldForwardProp: checkboxShouldForwardProp,
  systemProps: [space],
})(checkboxBaseStyles, checkboxColorStyles, checkboxFullWidthStyles)

// ─── Public component ─────────────────────────────────────────────────────────

/**
 * @description A checkbox: a native input no one sees, the icon of its state (unchecked, checked or
 * indeterminate) and its label. Its field's state comes from the `FormControl` and `Form` around it.
 * `v-model` holds its checked state; without one or `checked`, it keeps its own, from `defaultChecked`.
 */
export const Checkbox = defineComponent<
  CheckboxProps,
  CheckboxEmits,
  string,
  SlotsType<CheckboxSlots>
>(
  (props, { attrs, emit, slots }) => {
    // Resolve form-field props through context (Form -> FormControl -> explicit). `color` is
    // resolved after them: the theme's `defaultProps`, else `'default'`; `error` has no visual here.
    const defaults = useDefaultProps('Checkbox')
    const field = useFormControl(() => ({
      id: props.id,
      disabled: props.disabled,
      required: props.required,
      size: props.size,
      fullWidth: props.fullWidth,
      textColor: props.textColor,
    }))
    const own = ref(props.defaultChecked ?? false)
    const checked = computed(() => props.modelValue ?? props.checked ?? own.value)
    const { input, restore } = useControlInput(() => checked.value)
    // The indeterminate state is a property of the input, not an attribute.
    watchPostEffect(() => {
      input.value!.indeterminate = props.indeterminate ?? false
    })
    const onChange = (event: Event) => {
      own.value = isEventChecked(event)
      emit('update:modelValue', own.value)
      emit('change', event)
      restore()
    }

    return () => {
      const { slotProps, style, indeterminate = false } = props
      const fc = field.value
      // The `data-*` and `aria-*` attributes go to the input, the element with the role; the style
      // props place the label around it.
      const { input: inputAttributes, root } = splitControlAttributes(attrs)
      return h(
        CheckboxRoot,
        {
          color: props.color ?? fc.color ?? defaults.value.color ?? 'default',
          size: fc.size,
          disabled: fc.disabled,
          fullWidth: fc.fullWidth,
          // The style props, and the attributes of the root, in the order they were given.
          ...root,
          ...mergeOverrides(slotProps?.root, { style, class: root.class }),
        },
        () =>
          [
            h(HiddenInput, {
              ...mergeOverrides(slotProps?.input),
              ...inputAttributes,
              ref: input,
              type: 'checkbox',
              checked: checked.value,
              disabled: fc.disabled,
              id: fc.id,
              required: fc.required,
              name: props.name,
              value: props.value,
              onChange,
              'data-indeterminate': indeterminate || undefined,
              'aria-describedby': inputAttributes['aria-describedby'] ?? fc['aria-describedby'],
            }),
            h(CheckboxIconWrapper, { size: fc.size, ...mergeOverrides(slotProps?.icon) }, () => [
              h(
                'span',
                { class: checkboxIconClasses.unchecked },
                slots.icon?.() ?? h(UncheckedIcon)
              ),
              h(
                'span',
                { class: checkboxIconClasses.checked },
                slots.checkedIcon?.() ?? h(CheckedIcon)
              ),
              h('span', { class: checkboxIconClasses.indeterminate }, h(IndeterminateIcon)),
            ]),
            slots.default &&
              h(
                CheckboxLabel,
                { textColor: fc.textColor, ...mergeOverrides(slotProps?.label) },
                slots.default
              ),
          ].filter(Boolean)
      )
    }
  },
  {
    name: 'Checkbox',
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
        'slotProps',
        'style'
      ),
      checked: flag,
      defaultChecked: flag,
      disabled: flag,
      fullWidth: flag,
      indeterminate: flag,
      required: flag,
    },
    emits: { change: () => true, 'update:modelValue': () => true },
    slots: {},
  }
)
