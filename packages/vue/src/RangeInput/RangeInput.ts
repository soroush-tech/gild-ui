import { defineComponent, h, useId, watchEffect, type SlotsType } from 'vue'
import { useStyleValue } from '@umber-style/vue'
import { dir } from '@umber-style/rtl'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  getMarks,
  isRangeMarkActive,
  rangeInputCenteredTranslate,
  rangeInputInputShouldForwardProp,
  rangeInputInputStyles,
  rangeInputMarkLabelShouldForwardProp,
  rangeInputMarkLabelStyles,
  rangeInputMarkShouldForwardProp,
  rangeInputMarkStyles,
  rangeInputRailShouldForwardProp,
  rangeInputRailStyles,
  rangeInputRootStyles,
  rangeInputShouldForwardProp,
  rangeInputSystemProps,
  rangeInputThumbShouldForwardProp,
  rangeInputThumbStyles,
  rangeInputTrackShouldForwardProp,
  rangeInputTrackStyles,
  rangeInputValueLabelShouldForwardProp,
  rangeInputValueLabelStyles,
  valueToPercent,
  type RangeInputAxisStyleProps,
} from '@gild-ui/shared/styles/RangeInput'
import type { RangeInputOrientation } from '@gild-ui/shared/props/RangeInput'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides, type StyleOverride } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { useFormControl } from '../FormControl/useFormControl'
import { useRangeInput, type RangeInputValue } from './useRangeInput'
import type { RangeInputEmits, RangeInputProps, RangeInputSlots } from './RangeInput.types'

const RangeInputRoot = styled('span', {
  name: 'RangeInput',
  label: 'RangeInput',
  shouldForwardProp: rangeInputShouldForwardProp,
  systemProps: rangeInputSystemProps,
})(rangeInputRootStyles)

const RangeInputRail = styled('span', {
  name: 'RangeInput',
  slot: 'rail',
  label: 'RangeInputRail',
  shouldForwardProp: rangeInputRailShouldForwardProp,
})(rangeInputRailStyles)

const RangeInputTrack = styled('span', {
  name: 'RangeInput',
  slot: 'track',
  label: 'RangeInputTrack',
  shouldForwardProp: rangeInputTrackShouldForwardProp,
})(rangeInputTrackStyles)

// --- Marks ---

const RangeInputMark = styled('span', {
  name: 'RangeInput',
  slot: 'mark',
  label: 'RangeInputMark',
  shouldForwardProp: rangeInputMarkShouldForwardProp,
})(rangeInputMarkStyles)

const RangeInputMarkLabel = styled('span', {
  name: 'RangeInput',
  slot: 'markLabel',
  label: 'RangeInputMarkLabel',
  shouldForwardProp: rangeInputMarkLabelShouldForwardProp,
})((props: RangeInputAxisStyleProps & { theme: StyleTheme; percent: number }) => ({
  ...rangeInputMarkLabelStyles(props),
  // Its edge is the start edge: right to left, the centering goes the other way.
  ...(props.orientation !== 'vertical' && { transform: dir(rangeInputCenteredTranslate) }),
}))

// --- Thumb ---

const RangeInputThumb = styled('span', {
  name: 'RangeInput',
  slot: 'thumb',
  label: 'RangeInputThumb',
  shouldForwardProp: rangeInputThumbShouldForwardProp,
})(rangeInputThumbStyles)

// A thumb knows its own place, so it holds the live value of it: a drag writes no rule.
const PlacedThumb = defineComponent(
  (props: { percent: number; style?: StyleOverride }, { attrs, slots }) => {
    const place = useStyleValue(props.percent, '%')
    watchEffect(() => {
      place.value = props.percent
    })
    return () => {
      const { style: _style, ...rest } = attrs
      return h(RangeInputThumb, { ...rest, style: props.style, place }, slots)
    }
  },
  {
    name: 'RangeInputPlacedThumb',
    inheritAttrs: false,
    // A style is any form `StyleSheet.create` gives (an entry, a list, `false`): Vue checks no type of it.
    props: { percent: { type: Number, required: true }, style: { type: null } },
  }
)

const RangeInputInput = styled('input', {
  name: 'RangeInput',
  slot: 'input',
  label: 'RangeInputInput',
  shouldForwardProp: rangeInputInputShouldForwardProp,
})(rangeInputInputStyles)

const RangeInputValueLabel = styled('span', {
  name: 'RangeInput',
  slot: 'valueLabel',
  label: 'RangeInputValueLabel',
  shouldForwardProp: rangeInputValueLabelShouldForwardProp,
})(
  (props: {
    theme: StyleTheme
    color: keyof Theme['palette']
    orientation: RangeInputOrientation
    isOpen: boolean
  }) => ({
    ...rangeInputValueLabelStyles(props),
    ...(props.orientation !== 'vertical' && { transform: dir(rangeInputCenteredTranslate) }),
  })
)

/**
 * @description A slider: one value on a range, or two or more thumbs for a range of values.
 * Each thumb is a visually hidden native `<input type="range">`, so the keys (the arrows, Page,
 * Home and End), assistive technology and forms work as the platform's; the pointer drags a thumb,
 * touch included. Marks, a value label, a vertical layout and a track drawn or not or inverted.
 * In a `FormControl` it takes the field's size, color, error, and disabled state, and its
 * `FormLabel` targets the first thumb. `v-model` is the value.
 */
export const RangeInput = defineComponent<
  RangeInputProps,
  RangeInputEmits,
  string,
  SlotsType<RangeInputSlots>
>(
  (props, { attrs, emit }) => {
    const defaults = useDefaultProps('RangeInput')
    const field = useFormControl(() => ({
      id: props.id,
      error: props.error,
      disabled: props.disabled,
      size: props.size ?? defaults.value.size,
      color: props.color ?? defaults.value.color,
    }))
    const baseId = useId()
    const min = () => props.min ?? 0
    const max = () => props.max ?? 100
    const step = () => (props.step === undefined ? (defaults.value.step ?? 1) : props.step)
    const marks = () => getMarks(props.marks ?? false, step(), min(), max())
    const range = useRangeInput(() => ({
      value: props.modelValue ?? props.value,
      defaultValue: props.defaultValue,
      min: min(),
      max: max(),
      step: step(),
      shiftStep: props.shiftStep ?? defaults.value.shiftStep ?? 10,
      marks: marks(),
      orientation: props.orientation ?? defaults.value.orientation ?? 'horizontal',
      shouldSwapThumbs: props.shouldSwapThumbs ?? defaults.value.shouldSwapThumbs ?? true,
      isDisabled: field.value.disabled,
      name: props.name,
      onChange: (event: Event, value: RangeInputValue, activeThumb: number) => {
        emit('update:modelValue', value)
        emit('change', event, value, activeThumb)
      },
      onChangeCommitted: (event: Event, value: RangeInputValue) =>
        emit('changeCommitted', event, value),
    }))
    // Where the line starts, and how long it is: live values, so a drag writes no rule. They start
    // at the value's own place, which is what a server renders.
    const trackOf = () => {
      const values = range.values.value
      const start = valueToPercent(range.isRange.value ? values[0] : min(), min(), max())
      return { start, span: valueToPercent(values.at(-1)!, min(), max()) - start }
    }
    const initial = trackOf()
    const trackFrom = useStyleValue(initial.start, '%')
    const trackSpan = useStyleValue(initial.span, '%')
    watchEffect(() => {
      const { start, span } = trackOf()
      trackFrom.value = start
      trackSpan.value = span
    })

    return () => {
      const fc = field.value
      const dp = defaults.value
      const { slotProps, scale = (entry: number) => entry, getAriaLabel } = props
      // The `aria-*` attributes go to every thumb's input, each a slider; the `data-*` ones, as `id`,
      // to the first, so a test id names one element. The style props, `style` and `class` stay on
      // the root.
      const {
        class: className,
        style: _style,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledby,
        'aria-describedby': ariaDescribedby,
        ...others
      } = attrs
      const [attributes, rest] = splitAttributes(others)
      const ariaAttributes = Object.fromEntries(
        Object.entries(attributes).filter(([key]) => key.startsWith('aria-'))
      )
      const color = fc.error ? 'error' : (fc.color ?? 'primary')
      const orientation = props.orientation ?? dp.orientation ?? 'horizontal'
      const track = props.track ?? dp.track ?? 'normal'
      const valueLabel = props.valueLabel ?? dp.valueLabel ?? 'off'
      const values = range.values.value
      const isRange = range.isRange.value
      const isInverted = track === 'inverted'
      const axis = { size: fc.size, orientation }
      const active = range.active.value
      const lower = min()
      const upper = max()
      const currentStep = step()

      const markNodes = marks()
        .filter((mark) => mark.value >= lower && mark.value <= upper)
        .flatMap((mark) => {
          const percent = valueToPercent(mark.value, lower, upper)
          return [
            h(RangeInputMark, {
              key: `mark-${mark.value}`,
              'data-mark': mark.value,
              color,
              isActive: isRangeMarkActive(mark.value, values, { track, isRange }),
              percent,
              ...axis,
              ...mergeOverrides(slotProps?.mark),
            }),
            mark.label != null &&
              h(
                RangeInputMarkLabel,
                {
                  key: `label-${mark.value}`,
                  'aria-hidden': true,
                  percent,
                  ...axis,
                  ...mergeOverrides(slotProps?.markLabel),
                },
                () => mark.label
              ),
          ]
        })

      const thumbs = values.map((thumbValue, index) => {
        const isShown =
          valueLabel === 'on' ||
          (valueLabel === 'auto' &&
            [active, range.hovered.value, range.focused.value].includes(index))
        const scaled = scale(thumbValue)
        return h(
          PlacedThumb,
          {
            // A thumb has no identity but its place among the thumbs: its key is its place under this slider's id.
            key: `${baseId}-${index}`,
            'data-index': index,
            color,
            isActive: active === index,
            isPassive: active !== -1 && active !== index,
            percent: valueToPercent(thumbValue, lower, upper),
            isLastUsed: range.lastUsed.value === index,
            ...axis,
            ...mergeOverrides(slotProps?.thumb),
            ...range.getThumbProps(index),
          },
          () => [
            valueLabel !== 'off' &&
              h(
                RangeInputValueLabel,
                {
                  'aria-hidden': true,
                  color,
                  orientation,
                  isOpen: isShown,
                  ...mergeOverrides(slotProps?.valueLabel),
                },
                () => (props.formatValueLabel ? props.formatValueLabel(scaled, index) : scaled)
              ),
            h(RangeInputInput, {
              ...mergeOverrides(slotProps?.input),
              ...(index === 0 ? attributes : ariaAttributes),
              type: 'range',
              orientation,
              'data-index': index,
              id: index === 0 ? fc.id : undefined,
              name: props.name,
              min: lower,
              max: upper,
              step: currentStep ?? 'any',
              value: thumbValue,
              disabled: fc.disabled,
              'aria-label': getAriaLabel?.(index) ?? ariaLabel,
              'aria-labelledby': ariaLabelledby ?? fc.labelId,
              'aria-describedby': ariaDescribedby ?? fc['aria-describedby'],
              'aria-invalid': fc.error || undefined,
              'aria-orientation': orientation,
              'aria-valuemin': scale(lower),
              'aria-valuemax': scale(upper),
              'aria-valuenow': scaled,
              'aria-valuetext': props.getAriaValueText?.(scaled, index),
              ...range.getInputProps(index),
            }),
          ]
        )
      })

      return h(
        RangeInputRoot,
        {
          isDisabled: fc.disabled,
          ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
          ...axis,
          ...range.rootProps,
          ...rest,
        },
        () => [
          h(RangeInputRail, {
            color,
            isInverted,
            ...axis,
            ...mergeOverrides(slotProps?.rail),
          }),
          track !== false &&
            h(RangeInputTrack, {
              color,
              isInverted,
              isDragging: active !== -1,
              from: trackFrom,
              span: trackSpan,
              ...axis,
              ...mergeOverrides(slotProps?.track),
            }),
          ...markNodes,
          ...thumbs,
        ]
      )
    }
  },
  {
    name: 'RangeInput',
    inheritAttrs: false,
    props: {
      ...declare(
        'value',
        'modelValue',
        'defaultValue',
        'min',
        'max',
        'step',
        'shiftStep',
        'orientation',
        'track',
        'scale',
        'valueLabel',
        'formatValueLabel',
        'getAriaLabel',
        'getAriaValueText',
        'size',
        'color',
        'name',
        'id',
        'slotProps',
        'style'
      ),
      // A bare `marks` is `true`, as a boolean prop is.
      marks: { type: [Boolean, Array], default: undefined },
      shouldSwapThumbs: flag,
      disabled: flag,
      error: flag,
    },
    emits: {
      change: () => true,
      changeCommitted: () => true,
      'update:modelValue': () => true,
    },
    slots: {},
  }
)
