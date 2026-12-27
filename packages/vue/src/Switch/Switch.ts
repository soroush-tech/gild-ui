import { dir } from '@umber-style/rtl'
import { computed, defineComponent, h, ref, type SlotsType, type VNodeChild } from 'vue'
import { space } from '@soroush.tech/styled-system'
import { useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import {
  isSwitchToggleKey,
  switchBaseStyles,
  switchCheckedThumbStyles,
  switchClasses,
  switchEdgeStyles,
  switchInputStyles,
  switchLabelShouldForwardProp,
  switchLabelStyles,
  switchMarks,
  switchShouldForwardProp,
  switchThumbShouldForwardProp,
  switchThumbStyles,
  switchTrackShouldForwardProp,
  switchTrackStyles,
} from '@gild-ui/shared/styles/Switch'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { useFormControl } from '../FormControl/useFormControl'
import {
  isEventChecked,
  splitControlAttributes,
  useControlInput,
} from '../Checkbox/selectionControl'
import type { SwitchEmits, SwitchProps, SwitchSlots } from './Switch.types'

// ─── Mark icons (outside + marked) ───────────────────────────────────────────

const CheckMarkIcon = () =>
  h(
    'svg',
    { viewBox: '0 0 12 12', width: '0.6em', height: '0.6em', fill: 'none', 'aria-hidden': 'true' },
    [
      h('path', {
        d: 'M2 6L5 9L10 3',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
    ]
  )

const XMarkIcon = () =>
  h(
    'svg',
    { viewBox: '0 0 12 12', width: '0.6em', height: '0.6em', fill: 'none', 'aria-hidden': 'true' },
    [
      h('path', {
        d: 'M3 3L9 9M9 3L3 9',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
      }),
    ]
  )

// ─── Styled sub-components ───────────────────────────────────────────────────

const HiddenInput = styled('input', { name: 'Switch', slot: 'input', label: 'SwitchInput' })(
  switchInputStyles
)

const SwitchTrack = styled('span', {
  name: 'Switch',
  slot: 'track',
  label: 'SwitchTrack',
  shouldForwardProp: switchTrackShouldForwardProp,
})(switchTrackStyles)

const SwitchThumb = styled('span', {
  name: 'Switch',
  slot: 'thumb',
  label: 'SwitchThumb',
  shouldForwardProp: switchThumbShouldForwardProp,
})(switchThumbStyles)

// The label text: the control's color, unless the field has a text color of its own.
const SwitchLabel = styled('span', {
  name: 'Switch',
  slot: 'label',
  label: 'SwitchLabel',
  shouldForwardProp: switchLabelShouldForwardProp,
})(switchLabelStyles)

const SwitchRoot = styled('label', {
  name: 'Switch',
  label: 'Switch',
  shouldForwardProp: switchShouldForwardProp,
  systemProps: [space],
})(switchBaseStyles, switchCheckedThumbStyles({ dir }), switchEdgeStyles)

// ─── Public component ─────────────────────────────────────────────────────────

/**
 * @description A switch: a native checkbox no one sees, with the switch role, a track and its thumb,
 * and its label. It toggles on Space and on Enter. `v-model` holds its checked state; without one or
 * `checked`, it keeps its own, from `defaultChecked`. Its field's state comes from the `FormControl`
 * and `Form` around it.
 */
export const Switch = defineComponent<SwitchProps, SwitchEmits, string, SlotsType<SwitchSlots>>(
  (props, { attrs, emit, slots }) => {
    const theme = useTheme()
    // Resolve form-field props through context (Form -> FormControl -> explicit); `color` after them
    // takes the theme's `defaultProps`, else `'default'`.
    const defaults = useDefaultProps('Switch')
    const field = useFormControl(() => ({
      id: props.id,
      disabled: props.disabled,
      required: props.required,
      size: props.size,
      textColor: props.textColor,
    }))
    const own = ref(props.defaultChecked ?? false)
    const checked = computed(() => props.modelValue ?? props.checked ?? own.value)
    const { input, restore } = useControlInput(() => checked.value)
    const onChange = (event: Event) => {
      own.value = isEventChecked(event)
      emit('update:modelValue', own.value)
      emit('change', event)
      restore()
    }
    // The native checkbox already toggles on Space; add Enter for ARIA switch parity.
    const onKeydown = (event: KeyboardEvent) => {
      if (!isSwitchToggleKey(event.key)) return
      event.preventDefault()
      ;(event.currentTarget as HTMLInputElement).click()
    }

    return () => {
      const { slotProps, style, bg, edge = false, marked = false } = props
      const fc = field.value
      const variant = props.variant ?? themeDefault(theme.value, 'switchVariant', 'outside')
      const shape = props.shape ?? defaults.value.shape ?? 'pill'
      // outside + marked: inject default SVG mark icons unless the caller overrides them.
      const marks = switchMarks(marked, variant)
      const icon = slots.icon?.() ?? (marks.thumb ? h(XMarkIcon) : undefined)
      const checkedIcon = slots.checkedIcon?.() ?? (marks.thumb ? h(CheckMarkIcon) : undefined)
      // The `data-*` and `aria-*` attributes go to the input, the element with the role; the style
      // props place the label around it.
      const { input: inputAttributes, root } = splitControlAttributes(attrs)
      const trackMarks: VNodeChild[] = marks.track
        ? [
            h('span', { class: switchClasses.trackCheck }, h(CheckMarkIcon)),
            h('span', { class: switchClasses.trackX }, h(XMarkIcon)),
          ]
        : []
      return h(
        SwitchRoot,
        {
          color: props.color ?? fc.color ?? defaults.value.color ?? 'default',
          hasFixedThumb: props.hasFixedThumb ?? defaults.value.hasFixedThumb ?? false,
          hasFixedTrack: props.hasFixedTrack ?? defaults.value.hasFixedTrack ?? false,
          size: fc.size,
          variant,
          shape,
          disabled: fc.disabled,
          edge,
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
              role: 'switch',
              checked: checked.value,
              disabled: fc.disabled,
              id: fc.id,
              required: fc.required,
              onChange,
              // After the app's own listener, as on the web.
              onKeydown: [inputAttributes.onKeydown ?? [], onKeydown].flat(),
              'aria-describedby': inputAttributes['aria-describedby'] ?? fc['aria-describedby'],
            }),
            h(
              SwitchTrack,
              {
                ...mergeOverrides({ className: switchClasses.track }, slotProps?.track),
                size: fc.size,
                variant,
                shape,
                bg,
              },
              () => [
                ...trackMarks,
                h(
                  SwitchThumb,
                  {
                    ...mergeOverrides({ className: switchClasses.thumb }, slotProps?.thumb),
                    size: fc.size,
                    variant,
                    shape,
                  },
                  () =>
                    [
                      icon && h('span', { class: switchClasses.icon }, icon),
                      checkedIcon && h('span', { class: switchClasses.checkedIcon }, checkedIcon),
                    ].filter(Boolean)
                ),
              ]
            ),
            slots.default &&
              h(
                SwitchLabel,
                { textColor: fc.textColor, ...mergeOverrides(slotProps?.label) },
                slots.default
              ),
          ].filter(Boolean)
      )
    }
  },
  {
    name: 'Switch',
    inheritAttrs: false,
    props: {
      ...declare(
        'color',
        'textColor',
        'size',
        'variant',
        'shape',
        'bg',
        'edge',
        'id',
        'modelValue',
        'slotProps',
        'style'
      ),
      checked: flag,
      defaultChecked: flag,
      disabled: flag,
      disableRipple: flag,
      hasFixedThumb: flag,
      hasFixedTrack: flag,
      marked: flag,
      required: flag,
    },
    emits: { change: () => true, 'update:modelValue': () => true },
    slots: {},
  }
)
