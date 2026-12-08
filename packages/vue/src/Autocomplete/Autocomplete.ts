import {
  defineComponent,
  h,
  inject,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  useId,
  type DefineSetupFnComponent,
  type EmitsToProps,
  type PublicProps,
  type SlotsType,
  type VNode,
} from 'vue'
import { useTheme } from '@umber-style/vue'
import { keep } from '@umber-style/rtl'
import { space } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { placeAnchoredSurface } from '@gild-ui/shared/dom/anchoredPlacement'
import { inputVariantStyles } from '@gild-ui/shared/styles/inputVariantStyles'
import {
  autocompleteEmptyValue,
  autocompleteGroupLabelStyles,
  autocompleteHasStatus,
  autocompleteIndicatorLabel,
  autocompleteIndicatorStyles,
  autocompleteInputShouldForwardProp,
  autocompleteInputStyles,
  autocompleteListAria,
  autocompleteListStyles,
  autocompleteMargin,
  autocompleteOptionLabel,
  autocompleteOptionShouldForwardProp,
  autocompleteOptionStyles,
  autocompleteOrigins,
  autocompletePopupShouldForwardProp,
  autocompletePopupStyles,
  autocompleteRootShouldForwardProp,
  autocompleteRootStyles,
  autocompleteStatusStyles,
  autocompleteTagsStyles,
  autocompleteWidthStyles,
  createAutocomplete,
  filterAutocompleteOptions,
  groupAutocompleteOptions,
  isAutocompleteOptionEqual,
  resolveAutocomplete,
  type AutocompleteState,
} from '@gild-ui/shared/styles/Autocomplete'
import type { AutocompleteValue } from '@gild-ui/shared/props/Autocomplete'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { useFormControl } from '../FormControl/useFormControl'
import { FormControlContext } from '../FormControl/FormControlContext'
import { splitControlAttributes } from '../Checkbox/selectionControl'
import { Chip } from '../Chip'
import { Icon } from '../Icon'
import { Portal } from '../Portal'
import type { AutocompleteEmits, AutocompleteProps, AutocompleteSlots } from './Autocomplete.types'

// ─── Frame ────────────────────────────────────────────────────────────────────

const AutocompleteRoot = styled('div', {
  name: 'Autocomplete',
  label: 'Autocomplete',
  shouldForwardProp: autocompleteRootShouldForwardProp,
  systemProps: [space, autocompleteWidthStyles],
})(inputVariantStyles, autocompleteRootStyles)

const AutocompleteTags = styled('span', {
  name: 'Autocomplete',
  slot: 'tags',
  label: 'AutocompleteTags',
})(autocompleteTagsStyles)

const AutocompleteInput = styled('input', {
  name: 'Autocomplete',
  slot: 'input',
  label: 'AutocompleteInput',
  shouldForwardProp: autocompleteInputShouldForwardProp,
})(autocompleteInputStyles)

const AutocompleteClear = styled('button', {
  name: 'Autocomplete',
  slot: 'clearIndicator',
  label: 'AutocompleteClearIndicator',
})(autocompleteIndicatorStyles)

const AutocompletePopupIndicator = styled('button', {
  name: 'Autocomplete',
  slot: 'popupIndicator',
  label: 'AutocompletePopupIndicator',
})(autocompleteIndicatorStyles)

// ─── The list ─────────────────────────────────────────────────────────────────

const AutocompletePopup = styled('div', {
  name: 'Autocomplete',
  slot: 'popup',
  label: 'AutocompletePopup',
  shouldForwardProp: autocompletePopupShouldForwardProp,
})(autocompletePopupStyles(keep(0)))

const AutocompleteListbox = styled('ul', {
  name: 'Autocomplete',
  slot: 'listbox',
  label: 'AutocompleteListbox',
})(autocompleteListStyles)

const AutocompleteGroup = styled('li', {
  name: 'Autocomplete',
  slot: 'group',
  label: 'AutocompleteGroup',
})(autocompleteListStyles)

const AutocompleteGroupLabel = styled('div', {
  name: 'Autocomplete',
  slot: 'groupLabel',
  label: 'AutocompleteGroupLabel',
})(autocompleteGroupLabelStyles)

const AutocompleteGroupItems = styled('ul', {
  name: 'Autocomplete',
  slot: 'groupItems',
  label: 'AutocompleteGroupItems',
})(autocompleteListStyles)

const AutocompleteOption = styled('li', {
  name: 'Autocomplete',
  slot: 'option',
  label: 'AutocompleteOption',
  shouldForwardProp: autocompleteOptionShouldForwardProp,
})(autocompleteOptionStyles)

const AutocompleteStatus = styled('li', {
  name: 'Autocomplete',
  slot: 'status',
  label: 'AutocompleteStatus',
})(autocompleteStatusStyles)

/** The value of the field an event came from. */
const textOf = (event: Event) => (event.target as HTMLInputElement).value

/**
 * The list placed under the field while it is shown: as wide as the field at the least, then placed in
 * the window by the web's placement, after every render and on resize and any scroll. The highlighted
 * option is kept in view as the keys walk the list.
 */
function usePopupPlacement(
  frame: { value: HTMLElement | null },
  popup: { value: HTMLElement | null },
  shown: () => { isShown: boolean; highlightId: string | undefined }
) {
  let scrolledTo: string | undefined
  let isListening = false
  const place = () => {
    const surface = popup.value
    if (!shown().isShown || !surface) return
    surface.style.minWidth = `${(frame.value as HTMLElement).getBoundingClientRect().width}px`
    placeAnchoredSurface({
      anchor: frame.value,
      point: null,
      surface,
      getOrigins: autocompleteOrigins,
      margin: autocompleteMargin,
    })
  }
  const listen = (on: boolean) => {
    if (on === isListening) return
    isListening = on
    if (on) {
      window.addEventListener('resize', place)
      window.addEventListener('scroll', place, true)
    } else {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }
  const update = () => {
    const { isShown, highlightId } = shown()
    listen(isShown)
    place()
    const target = isShown ? highlightId : undefined
    if (target !== undefined && target !== scrolledTo)
      document.getElementById(target)?.scrollIntoView?.({ block: 'nearest' })
    scrolledTo = target
  }
  onMounted(update)
  onUpdated(update)
  onBeforeUnmount(() => listen(false))
}

/** An option of the implementation: what a field is given, of any type its labels say. */
type Option = unknown
/** Whether the implementation chooses one or several: `multiple` says, at run time. */
type Several = boolean | undefined

/**
 * The component, generic as the web's in its options and in `multiple`: `defineComponent` keeps no
 * type parameter, so it is written out by name, with its emits as listeners.
 */
type AutocompleteComponent = new <T = string, Multiple extends boolean | undefined = false>(
  props: AutocompleteProps<T, Multiple> & EmitsToProps<AutocompleteEmits<T, Multiple>> & PublicProps
) => InstanceType<
  DefineSetupFnComponent<
    AutocompleteProps<T, Multiple>,
    AutocompleteEmits<T, Multiple>,
    SlotsType<AutocompleteSlots<T>>
  >
>

/**
 * @description A field whose text finds an option in a list: a `role="combobox"` input with a
 * listbox below it, `aria-activedescendant` on the highlighted option. ArrowDown and ArrowUp open
 * it and step through the options, Home and End go to the first and the last while it is being
 * walked, Enter chooses, Escape closes. `multiple` shows the choice as `Chip`s, and Backspace in
 * the empty field takes the last off; `shouldAllowFreeText` takes what is typed as a value. In a
 * `FormControl` its `FormLabel` names it, and its size, color, error and disabled state apply.
 * `v-model` holds the value and `v-model:inputValue` the text; the `option` slot draws a row.
 */
export const Autocomplete = defineComponent<
  AutocompleteProps<Option, Several>,
  AutocompleteEmits<Option, Several>,
  string,
  SlotsType<AutocompleteSlots<Option>>
>(
  (props, { attrs, emit, slots }) => {
    const theme = useTheme()
    const defaults = useDefaultProps('Autocomplete')
    const isInField = inject(FormControlContext, undefined) !== undefined
    const field = useFormControl(() => ({
      id: props.id,
      error: props.error,
      disabled: props.disabled,
      required: props.required,
      size: props.size ?? defaults.value.size,
      fullWidth: props.fullWidth,
      color: props.color ?? defaults.value.color,
      textColor: props.textColor ?? defaults.value.textColor,
    }))
    const baseId = useId()
    const listboxId = `${baseId}-listbox`
    const optionId = (index: number) => `${baseId}-option-${index}`

    const own = ref(props.defaultValue ?? autocompleteEmptyValue<Option, Several>(props.multiple))
    const typed = ref<string | null>(null)
    const isOpen = ref(false)
    const highlight = ref(-1)
    const ownerValue = () => (props.modelValue === undefined ? props.value : props.modelValue)

    const frame = ref<HTMLElement | null>(null)
    const input = ref<HTMLInputElement | null>(null)
    const popup = ref<HTMLElement | null>(null)
    let shown = { isShown: false, highlightId: undefined as string | undefined }
    usePopupPlacement(frame, popup, () => shown)

    return () => {
      const fc = field.value
      const { slotProps } = props
      const getOptionLabel = props.getOptionLabel ?? autocompleteOptionLabel
      const settings = resolveAutocomplete(props, defaults.value, theme.value)
      const color = fc.color ?? themeDefault(theme.value, 'color', 'primary')
      const state: AutocompleteState<Option, Several, Event> = createAutocomplete<
        Option,
        Several,
        Event
      >(
        {
          options: props.options,
          multiple: props.multiple,
          inputValue: props.inputValue,
          onChange: (event, value, reason) => emit('change', event, value, reason),
          onInputChange: (event, value, reason) => {
            emit('inputChange', event, value, reason)
            emit('update:inputValue', value)
          },
          getOptionLabel,
          isOptionEqualToValue: props.isOptionEqualToValue ?? isAutocompleteOptionEqual,
          filterOptions:
            props.filterOptions ??
            ((list, query) => filterAutocompleteOptions(list, query, getOptionLabel)),
          shouldAllowFreeText: settings.shouldAllowFreeText,
          disabled: fc.disabled,
        },
        {
          value: (ownerValue() ?? own.value) as AutocompleteValue<Option, Several>,
          setValue: (value) => {
            own.value = value
            emit('update:modelValue', value)
          },
          typed: typed.value,
          setTyped: (text) => (typed.value = text),
          isOpen: isOpen.value,
          setIsOpen: (open) => (isOpen.value = open),
          highlight: highlight.value,
          setHighlight: (index) => (highlight.value = index),
        }
      )
      const { filtered } = state
      const hasStatus = autocompleteHasStatus(
        filtered.length,
        props.isLoading ?? false,
        settings.noOptionsText
      )
      const isShown = state.isOpen && !fc.disabled && (filtered.length > 0 || hasStatus)
      shown = {
        isShown,
        highlightId: state.highlight === -1 ? undefined : optionId(state.highlight),
      }
      // Required of the field until something is chosen.
      const isRequired = fc.required && state.selected.length === 0

      // The `data-*` and `aria-*` attributes and the listeners go to the field, the element with the
      // role; `class` and the style props go to the frame, the visible box around it.
      const { input: inputAttributes, root } = splitControlAttributes(attrs)
      const { class: className, ...styleProps } = root
      const ariaLabel = attrs['aria-label']
      const ariaLabelledby = attrs['aria-labelledby']

      const row = (option: Option, index: number) => {
        const isSelected = state.isSelected(option)
        const isHighlighted = index === state.highlight
        return h(
          AutocompleteOption,
          {
            ...mergeOverrides(slotProps?.option),
            key: index,
            id: optionId(index),
            role: 'option',
            'aria-selected': isSelected,
            isSelected,
            isHighlighted,
            onClick: (event: Event) => state.selectOption(event, option),
            onMousemove: () => !isHighlighted && state.setHighlight(index),
          },
          () =>
            slots.option
              ? slots.option({ option, isSelected, isHighlighted })
              : getOptionLabel(option)
        )
      }

      // Grouped: a heading, and the options of the group under it - each counted in the whole list.
      const rows = (): VNode[] => {
        const { groupBy } = props
        if (!groupBy) return filtered.map((option, index) => row(option, index))
        return groupAutocompleteOptions(filtered, groupBy).map((group, position) => {
          const groupId = `${baseId}-group-${position}`
          return h(
            AutocompleteGroup,
            { ...mergeOverrides(slotProps?.group), key: groupId, role: 'presentation' },
            () => [
              h(
                AutocompleteGroupLabel,
                { ...mergeOverrides(slotProps?.groupLabel), id: groupId },
                () => group.label
              ),
              h(
                AutocompleteGroupItems,
                {
                  ...mergeOverrides(slotProps?.groupItems),
                  role: 'group',
                  'aria-labelledby': groupId,
                },
                () => group.rows.map(({ option, index }) => row(option, index))
              ),
            ]
          )
        })
      }

      const tags = () =>
        h(AutocompleteTags, mergeOverrides(slotProps?.tags), () =>
          state.selected.map((option, index) => {
            const label = getOptionLabel(option)
            const { getRemoveLabel } = props
            return h(Chip, {
              key: `${label}-${index}`,
              label,
              size: 'sm',
              disabled: fc.disabled,
              onDelete: getRemoveLabel
                ? (event: Event) => state.removeOption(event, option)
                : undefined,
              deleteLabel: getRemoveLabel?.(label),
            })
          })
        )

      const frameChildren = [
        props.multiple === true && state.selected.length > 0 ? tags() : null,
        h(AutocompleteInput, {
          ...mergeOverrides(slotProps?.input),
          ...inputAttributes,
          ref: input,
          id: fc.id,
          name: props.name,
          type: 'text',
          role: 'combobox',
          'aria-autocomplete': 'list',
          'aria-expanded': isShown,
          ...autocompleteListAria(isShown, state.highlight, listboxId, optionId),
          'aria-label': ariaLabel,
          'aria-labelledby': ariaLabelledby,
          'aria-describedby': inputAttributes['aria-describedby'] ?? fc['aria-describedby'],
          'aria-invalid': fc.error || undefined,
          'aria-required': isRequired || undefined,
          autocomplete: 'off',
          sizeToken: fc.size,
          placeholder: props.placeholder,
          disabled: fc.disabled,
          required: isRequired,
          value: state.inputValue,
          onInput: (event: Event) => state.input(event, textOf(event)),
          onKeydown: (event: KeyboardEvent) => state.keyDown(event),
          onBlur: (event: FocusEvent) => state.blur(event),
        }),
        settings.clearLabel !== undefined && state.hasClearable && !fc.disabled
          ? h(
              AutocompleteClear,
              {
                ...mergeOverrides(slotProps?.clearIndicator),
                type: 'button',
                tabindex: -1,
                'aria-label': settings.clearLabel,
                onClick: (event: Event) => state.clear(event),
              },
              () => h(Icon, { name: 'close', size: fc.size, color: 'inherit' })
            )
          : null,
        h(
          AutocompletePopupIndicator,
          {
            ...mergeOverrides(slotProps?.popupIndicator),
            type: 'button',
            tabindex: -1,
            ...autocompleteIndicatorLabel(isShown, settings.closeLabel, settings.openLabel),
            disabled: fc.disabled,
            // A press must not take the focus from the field - or it would close as it leaves.
            onMousedown: (event: Event) => event.preventDefault(),
            onClick: () => {
              state.toggle()
              input.value?.focus()
            },
          },
          () =>
            h(Icon, {
              name: isShown ? 'expand_less' : 'expand_more',
              size: fc.size,
              color: 'inherit',
            })
        ),
      ]

      const frameNode = h(
        AutocompleteRoot,
        {
          ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
          ref: frame,
          color,
          textColor: fc.textColor,
          borderRadius: settings.borderRadius,
          variant: settings.variant,
          isError: fc.error,
          isDisabled: fc.disabled,
          isFullWidth: fc.fullWidth,
          isInField,
          // A press on the frame - not on the input or a control - puts the cursor in the field.
          onMousedown: (event: MouseEvent) => {
            if (event.target !== event.currentTarget) return
            event.preventDefault()
            input.value?.focus()
          },
          ...styleProps,
        },
        () => frameChildren.filter(Boolean)
      )

      // Always two children, so the frame is never mounted again as the list opens and closes.
      return [
        frameNode,
        isShown &&
          h(Portal, null, () =>
            h(
              AutocompletePopup,
              {
                ...mergeOverrides(slotProps?.popup),
                ref: popup,
                layer: settings.layer,
                borderRadius: settings.borderRadius,
                bg: settings.bg,
                // A press on the list must not take the focus from the field.
                onMousedown: (event: Event) => event.preventDefault(),
              },
              () =>
                h(
                  AutocompleteListbox,
                  {
                    ...mergeOverrides(slotProps?.listbox),
                    id: listboxId,
                    role: 'listbox',
                    'aria-multiselectable': props.multiple === true ? true : undefined,
                    'aria-label': ariaLabel,
                    'aria-labelledby': ariaLabelledby,
                  },
                  () =>
                    filtered.length > 0
                      ? rows()
                      : h(
                          AutocompleteStatus,
                          { ...mergeOverrides(slotProps?.status), role: 'presentation' },
                          () => (props.isLoading ? settings.loadingText : settings.noOptionsText)
                        )
                )
            )
          ),
      ]
    }
  },
  {
    name: 'Autocomplete',
    inheritAttrs: false,
    props: {
      ...declare(
        'value',
        'defaultValue',
        'modelValue',
        'inputValue',
        'getOptionLabel',
        'isOptionEqualToValue',
        'filterOptions',
        'groupBy',
        'loadingText',
        'noOptionsText',
        'clearLabel',
        'openLabel',
        'closeLabel',
        'getRemoveLabel',
        'placeholder',
        'variant',
        'size',
        'color',
        'textColor',
        'borderRadius',
        'bg',
        'name',
        'id',
        'layer',
        'slotProps',
        'style'
      ),
      options: { type: Array, required: true },
      multiple: flag,
      shouldAllowFreeText: flag,
      isLoading: flag,
      disabled: flag,
      error: flag,
      required: flag,
      fullWidth: flag,
    },
    emits: {
      change: () => true,
      inputChange: () => true,
      'update:modelValue': () => true,
      'update:inputValue': () => true,
    },
    slots: {},
  }
) as unknown as AutocompleteComponent
