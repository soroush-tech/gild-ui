import {
  computed,
  defineComponent,
  h,
  inject,
  ref,
  useId,
  type SlotsType,
  type VNodeChild,
} from 'vue'
import { roundToPrecision } from '@gild-ui/core/utils'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import {
  getHoverValue,
  getRatingDisplayValue,
  getRatingSteps,
  isRatingFilled,
  parseRating,
  RATING_NONE as NONE,
  ratingDecimalShouldForwardProp,
  ratingDecimalStyles,
  ratingEmptyLabelShouldForwardProp,
  ratingEmptyLabelStyles,
  ratingIconShouldForwardProp,
  ratingIconStyles,
  ratingItemShouldForwardProp,
  ratingItemStyles,
  ratingRootStyles,
  ratingShouldForwardProp,
  ratingSystemProps,
  ratingVisuallyHidden,
} from '@gild-ui/shared/styles/Rating'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Icon } from '../Icon'
import { FormControlContext } from '../FormControl/FormControlContext'
import { useFormControl } from '../FormControl/useFormControl'
import type { RatingEmits, RatingProps, RatingSlots } from './Rating.types'

const RatingRoot = styled('span', {
  name: 'Rating',
  label: 'Rating',
  shouldForwardProp: ratingShouldForwardProp,
  systemProps: ratingSystemProps,
})(ratingRootStyles)

const RatingItem = styled('label', {
  name: 'Rating',
  slot: 'item',
  label: 'RatingItem',
  shouldForwardProp: ratingItemShouldForwardProp,
})(ratingItemStyles)

// The "no rating" radio has no item of its own: its ring is drawn round the whole rating.
const RatingEmptyLabel = styled('label', {
  name: 'Rating',
  slot: 'emptyLabel',
  label: 'RatingEmptyLabel',
  shouldForwardProp: ratingEmptyLabelShouldForwardProp,
})(ratingEmptyLabelStyles)

const RatingInput = styled('input', {
  name: 'Rating',
  slot: 'input',
  label: 'RatingInput',
})(ratingVisuallyHidden)

const RatingText = styled('span', {
  name: 'Rating',
  slot: 'text',
  label: 'RatingText',
})(ratingVisuallyHidden)

const RatingIcon = styled('span', {
  name: 'Rating',
  slot: 'icon',
  label: 'RatingIcon',
  shouldForwardProp: ratingIconShouldForwardProp,
})(ratingIconStyles)

// A fractional item: one icon's room shared by the steps in it, each labelling its own part.
const RatingDecimal = styled('span', {
  name: 'Rating',
  slot: 'decimal',
  label: 'RatingDecimal',
  shouldForwardProp: ratingDecimalShouldForwardProp,
})(ratingDecimalStyles)

/** The value of the radio an event came from. */
const radioValue = (event: Event) => (event.currentTarget as HTMLInputElement).value

/**
 * @description A rating: a row of icons the user sets - or, `readOnly`, shows. A group of visually
 * hidden native radio inputs, so keys (Tab to the rating, the arrows to change it), assistive
 * technology and forms work as the platform's; hovering previews the value, and pressing the
 * chosen item clears it. In a `FormControl` it takes the field's size, color, error and
 * disabled state, and its `FormLabel` names it. `v-model` is the rating.
 */
export const Rating = defineComponent<RatingProps, RatingEmits, string, SlotsType<RatingSlots>>(
  (props, { attrs, emit, slots }) => {
    const defaults = useDefaultProps('Rating')
    const isInField = inject(FormControlContext, undefined) !== undefined
    const field = useFormControl(() => ({
      id: props.id,
      error: props.error,
      disabled: props.disabled,
      required: props.required,
      size: props.size ?? defaults.value.size,
      color: props.color ?? defaults.value.color,
    }))
    const generatedName = useId()
    const precision = computed(() => props.precision ?? defaults.value.precision ?? 1)
    const max = computed(() => props.max ?? defaults.value.max ?? 5)

    // The rating (controlled or not, rounded to its precision), and what the pointer and the focus are on.
    const own = ref<number | null>(props.defaultValue ?? null)
    const value = computed(() => {
      const controlled = props.modelValue === undefined ? props.value : props.modelValue
      return controlled === undefined ? own.value : controlled
    })
    const rounded = computed(() => roundToPrecision(value.value, precision.value))
    const hover = ref(NONE)
    const focus = ref(NONE)
    const setActive = (next: number) => {
      hover.value = next
      focus.value = next
    }
    const change = (event: Event, next: number | null) => {
      own.value = next
      emit('update:modelValue', next)
      emit('change', event, next)
    }

    const handleMouseMove = (event: MouseEvent) => {
      const element = event.currentTarget as HTMLElement
      const { left, right, width } = element.getBoundingClientRect()
      // A box with no width - not laid out - has no place for the pointer to be.
      if (width === 0) return
      const offset = isRtl(element) ? right - event.clientX : event.clientX - left
      const next = getHoverValue({ offset, width, max: max.value, precision: precision.value })
      const previous = hover.value
      setActive(next)
      if (previous !== next) emit('changeActive', event, next)
    }
    const handleMouseLeave = (event: MouseEvent) => {
      const previous = hover.value
      setActive(NONE)
      if (previous !== NONE) emit('changeActive', event, NONE)
    }
    const handleChange = (event: Event) => {
      // The pointer's value wins over the key's: a press and a key at once is the press.
      change(event, hover.value === NONE ? parseRating(radioValue(event)) : hover.value)
    }
    // A press on the chosen item clears it. A key's click has no position, so it isn't one.
    const handleClear = (event: MouseEvent) => {
      if (event.clientX === 0 && event.clientY === 0) return
      const wasChosen = Number.parseFloat(radioValue(event)) === rounded.value
      setActive(NONE)
      own.value = null
      if (wasChosen) change(event, null)
    }
    const handleFocus = (event: FocusEvent) => {
      focus.value = Number.parseFloat(radioValue(event))
    }
    const handleBlur = () => {
      if (hover.value === NONE) focus.value = NONE
    }

    return () => {
      const fc = field.value
      const { slotProps } = props
      const color = fc.color ?? 'warning'
      const highlightSelectedOnly =
        props.highlightSelectedOnly ?? defaults.value.highlightSelectedOnly ?? false
      const getLabelText = props.getLabelText ?? String
      const name = props.name ?? generatedName
      const readOnly = props.readOnly ?? false
      // A display draws no radios; a disabled rating draws them off, so a form skips them.
      const isInput = !readOnly
      const displayValue = getRatingDisplayValue(focus.value, rounded.value)
      const shown = displayValue ?? 0
      const isActiveRating = hover.value !== NONE || focus.value !== NONE
      const icon = (): VNodeChild =>
        slots.icon?.() ?? h(Icon, { name: 'star', size: '1em', color: 'inherit' })
      const emptyIcon = (): VNodeChild =>
        slots.emptyIcon?.() ?? h(Icon, { name: 'star_border', size: '1em', color: 'inherit' })

      const renderItem = (itemValue: number, partialWidth?: string, isActive = false) => {
        const isFilled = isRatingFilled(itemValue, shown, highlightSelectedOnly)
        const glyph = h(
          RatingIcon,
          {
            color,
            isFilled,
            isActive,
            isError: fc.error,
            ...mergeOverrides(slotProps?.icon),
          },
          () => (isFilled ? icon() : emptyIcon())
        )
        const item = { key: itemValue, color, partialWidth, ...mergeOverrides(slotProps?.item) }
        if (!isInput) return h(RatingItem, { ...item, as: 'span' }, () => glyph)
        return h(RatingItem, item, () => [
          glyph,
          h(RatingText, mergeOverrides(slotProps?.text), () => getLabelText(itemValue)),
          h(RatingInput, {
            ...mergeOverrides(slotProps?.input),
            type: 'radio',
            name,
            value: itemValue,
            checked: itemValue === rounded.value,
            required: fc.required,
            disabled: fc.disabled,
            onChange: handleChange,
            onClick: handleClear,
            onFocus: handleFocus,
            onBlur: handleBlur,
          }),
        ])
      }

      const items = Array.from({ length: max.value }, (_, index) => {
        const itemValue = index + 1
        const isActive = isActiveRating && itemValue === Math.ceil(shown)
        if (precision.value >= 1) return renderItem(itemValue, undefined, isActive)
        // Below 1, an item holds the steps in it: each label spans just its own part of the icon.
        return h(
          RatingDecimal,
          { key: itemValue, isActive, ...mergeOverrides(slotProps?.decimal) },
          () =>
            getRatingSteps(itemValue, precision.value, displayValue).map((step) =>
              renderItem(step.value, step.partialWidth)
            )
        )
      })

      const {
        class: className,
        style: _style,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledby,
        'aria-describedby': ariaDescribedby,
        ...rest
      } = attrs
      // A display is one image, named by its rating.
      const displayLabel = isInput ? undefined : getLabelText(rounded.value ?? 0)
      const groupProps = isInput
        ? {
            role: 'radiogroup',
            'aria-labelledby': ariaLabelledby ?? fc.labelId,
            'aria-describedby': ariaDescribedby ?? fc['aria-describedby'],
            'aria-required': fc.required || undefined,
            'aria-invalid': fc.error || undefined,
            onMousemove: handleMouseMove,
            onMouseleave: handleMouseLeave,
          }
        : { role: 'img', 'aria-labelledby': ariaLabelledby }

      return h(
        RatingRoot,
        {
          id: fc.id,
          size: fc.size,
          color,
          isDisabled: fc.disabled,
          isReadOnly: readOnly,
          isInField,
          ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
          ...rest,
          'aria-label': ariaLabel ?? displayLabel,
          ...groupProps,
        },
        () => [
          ...items,
          isInput &&
            !fc.disabled &&
            props.emptyLabelText !== undefined &&
            h(RatingEmptyLabel, { color, ...mergeOverrides(slotProps?.emptyLabel) }, () => [
              h(RatingInput, {
                ...mergeOverrides(slotProps?.input),
                type: 'radio',
                name,
                value: '',
                checked: rounded.value === null,
                onChange: handleChange,
              }),
              h(RatingText, mergeOverrides(slotProps?.text), () => props.emptyLabelText),
            ]),
        ]
      )
    }
  },
  {
    name: 'Rating',
    inheritAttrs: false,
    props: {
      ...declare(
        'value',
        'modelValue',
        'defaultValue',
        'max',
        'precision',
        'getLabelText',
        'emptyLabelText',
        'size',
        'color',
        'name',
        'id',
        'slotProps',
        'style'
      ),
      highlightSelectedOnly: flag,
      readOnly: flag,
      disabled: flag,
      required: flag,
      error: flag,
    },
    emits: {
      change: () => true,
      changeActive: () => true,
      'update:modelValue': () => true,
    },
    slots: {},
  }
)
