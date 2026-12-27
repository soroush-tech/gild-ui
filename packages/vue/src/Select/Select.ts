import {
  cloneVNode,
  Comment,
  defineComponent,
  Fragment,
  h,
  isVNode,
  onMounted,
  onUpdated,
  ref,
  Text,
  useId,
  type ComponentPublicInstance,
  type SlotsType,
  type VNode,
  type VNodeArrayChildren,
  type VNodeChild,
} from 'vue'
import { useStyleValue, useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import type { SelectValue } from '@gild-ui/shared/props/Select'
import {
  SELECT_EMPTY_TEXT,
  getSelectDisplayLabel,
  getSelectInitialHighlight,
  getSelectKeyAction,
  isSelectOptionSelected,
  moveSelectHighlight,
  nextSelectValue,
  resolveSelectValue,
  selectActiveDescendant,
  selectAnchorOrigin,
  selectFormValue,
  selectInitialValue,
  selectListboxStyles,
  selectNativeOptions,
  selectNativeValue,
  selectOptionId,
  selectPopoverShouldForwardProp,
  selectPopoverStyles,
  selectTransformOrigin,
  selectTriggerShouldForwardProp,
  selectTriggerStyles,
  selectTriggerSystemProps,
  selectValueAreaShouldForwardProp,
  selectValueAreaStyles,
  selectValueGhostStyles,
  selectValueStyles,
  type SelectOption,
} from '@gild-ui/shared/styles/Select'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { Icon } from '../Icon'
import { Popover } from '../Popover'
import { NativeSelect } from '../NativeSelect'
import { useFormControl } from '../FormControl/useFormControl'
import { elementOf, isDisabled } from '../Tooltip/element'
import type { SelectEmits, SelectProps, SelectSlots } from './Select.types'

// --- Trigger ---

const Trigger = styled('div', {
  name: 'Select',
  label: 'Select',
  shouldForwardProp: selectTriggerShouldForwardProp,
  systemProps: selectTriggerSystemProps,
})(...selectTriggerStyles)

const ValueArea = styled('span', {
  name: 'Select',
  slot: 'valueArea',
  label: 'SelectValueArea',
  shouldForwardProp: selectValueAreaShouldForwardProp,
})(selectValueAreaStyles)

const ValueGhost = styled('span', {
  name: 'Select',
  slot: 'valueGhost',
  label: 'SelectValueGhost',
})(selectValueGhostStyles)

const TriggerValue = styled('span', { name: 'Select', slot: 'value', label: 'SelectValue' })(
  selectValueStyles
)

// --- Popover ---

const SelectPopover = styled(Popover, { shouldForwardProp: selectPopoverShouldForwardProp })(
  selectPopoverStyles
)

const ListBox = styled('ul', { name: 'Select', slot: 'listbox', label: 'SelectListbox' })(
  selectListboxStyles
)

// --- The options of the default slot ---

/** The props of an option's vnode, as the template wrote them: camelCase, or kebab-case. */
type RawProps = Record<string, unknown>

/** The elements and components a slot renders, past fragments (a `v-for`), comments (a `v-if`) and text. */
function flatten(nodes: VNodeChild): VNode[] {
  if (Array.isArray(nodes)) return (nodes as VNodeArrayChildren).flatMap((node) => flatten(node))
  if (!isVNode(nodes) || nodes.type === Comment || nodes.type === Text) return []
  return nodes.type === Fragment ? flatten(nodes.children as VNodeArrayChildren) : [nodes]
}

/** A child's own prop, written camelCase or kebab-case. */
const propOf = (props: RawProps, camel: string, kebab: string) => props[camel] ?? props[kebab]

/** What an option shows: its default slot, rendered afresh for each place it is drawn. */
function labelOf(node: VNode): VNodeChild {
  const { children } = node
  if (children !== null && typeof children === 'object' && !Array.isArray(children)) {
    return (children as { default?: () => VNodeChild }).default?.()
  }
  return children as VNodeChild
}

/** The text of a label, as a native `<option>` shows it. */
function textOf(label: VNodeChild): string {
  if (Array.isArray(label)) return label.map((part) => textOf(part as VNodeChild)).join('')
  if (isVNode(label)) {
    if (label.type === Comment) return ''
    const content = typeof label.children === 'string' ? label.children : labelOf(label)
    return textOf(content)
  }
  return label === null || label === undefined || typeof label === 'boolean' ? '' : String(label)
}

/** An option of the slot: its vnode, and its value, label and disabled state. */
interface SlotOption extends SelectOption<() => VNodeChild> {
  node: VNode
}

const optionsOf = (nodes: VNode[]): SlotOption[] =>
  nodes.flatMap((node) => {
    const props = (node.props ?? {}) as RawProps
    if (props.value === undefined) return []
    return [
      {
        node,
        value: props.value as string | number,
        label: () => labelOf(node),
        disabled: isDisabled(props.disabled),
      },
    ]
  })

/** The trigger's text for a value: the label of its option, or the labels of its options and commas. */
const displayOf = (label: ReturnType<typeof getSelectDisplayLabel<() => VNodeChild>>): VNodeChild =>
  Array.isArray(label) ? label.map((part) => (typeof part === 'string' ? part : part())) : label?.()

/** What the ghost holds, unseen: every label and the placeholder, so the trigger fits the widest. */
const ghostOf = (options: readonly SlotOption[], placeholder: string | undefined) => [
  ...options.map((option) => h('span', { key: String(option.value) }, [option.label()])),
  placeholder === undefined ? null : h('span', placeholder),
]

type Reference = Element | ComponentPublicInstance | null

/**
 * @description A form select with a themeable listbox: a `role="combobox"` trigger and a teleported
 * `role="listbox"` placed under it, its options the `MenuItem`s of the default slot. It chooses one
 * value, or several with `multiple`, and takes the field state of the `FormControl` and `Form` around
 * it. `native` renders a `NativeSelect` instead. `v-model` is the value, `v-model:open` the list's
 * open state.
 */
export const Select = defineComponent<SelectProps, SelectEmits, string, SlotsType<SelectSlots>>(
  (props, { attrs, emit, slots }) => {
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
    const listboxId = `${useId()}-listbox`
    const trigger = ref<Reference>(null)
    const anchor = () => elementOf(trigger.value)
    // The list is at least as wide as the trigger: a live value, so a new width is no new class.
    const popoverMinWidth = useStyleValue(0, 'px')
    const measure = () => {
      popoverMinWidth.value = anchor()?.offsetWidth ?? 0
    }
    onMounted(measure)
    onUpdated(measure)

    // The choice while it is uncontrolled.
    const own = ref<SelectValue>(selectInitialValue(props.defaultValue, props.multiple ?? false))
    const ownOpen = ref(props.defaultOpen ?? false)
    const highlighted = ref(-1)

    const currentValue = () =>
      resolveSelectValue(props.modelValue ?? props.value ?? own.value, props.multiple ?? false)
    const isOpen = () => props.open ?? ownOpen.value

    const openMenu = () => {
      if (props.open === undefined) ownOpen.value = true
      emit('open')
      emit('update:open', true)
    }
    const closeMenu = () => {
      if (props.open === undefined) ownOpen.value = false
      emit('close')
      emit('update:open', false)
    }
    const change = (next: SelectValue) => {
      if (props.modelValue === undefined && props.value === undefined) own.value = next
      emit('update:modelValue', next)
      emit('change', next)
    }

    return () => {
      const fc = field.value
      const { class: className, style: _style, ...attributes } = attrs
      const { slotProps, placeholder, borderRadius } = props
      // A combobox is no native control, so its `FormLabel` names it through `aria-labelledby`.
      const labelId = props.labelId ?? fc.labelId
      const color = fc.color ?? themeDefault(theme.value, 'color', 'primary')
      // None is the controls' paper (or the theme's `defaults.inputBg`), which the styles read.
      const bg = props.bg
      const variant = props.variant ?? themeDefault(theme.value, 'inputVariant', 'default')
      // Left undefined so the trigger and rows fall back to the accent color's `main`.
      const textColor = fc.textColor
      const multiple = props.multiple ?? false
      const nodes = flatten(slots.default?.())
      const options = optionsOf(nodes)
      const value = currentValue()

      // Native path: delegate to NativeSelect (single-select) with derived text options.
      if (props.native) {
        return h(NativeSelect, {
          ...attributes,
          options: selectNativeOptions(
            options.map((option) => ({ ...option, label: textOf(option.label()) }))
          ),
          value: selectNativeValue(props.modelValue ?? props.value),
          defaultValue: selectNativeValue(props.defaultValue),
          onChange: change,
          placeholder,
          borderRadius,
          color: props.color,
          textColor: props.textColor,
          bg,
          disabled: props.disabled,
          error: props.error,
          fullWidth: props.fullWidth,
          required: props.required,
          size: props.size,
          variant,
          iconName: props.iconName,
          iconProps: props.iconProps,
          id: props.id,
          name: props.name,
          class: className,
          style: props.style,
          // The slots that have an element here: the frame, and the `<select>`, which shows the value
          // as the trigger's `value` does. The platform draws the list, so `listbox` and the value area
          // have none.
          slotProps: { root: slotProps?.root, select: slotProps?.value },
          // The accessible name, as on the custom listbox's trigger.
          selectProps: {
            'aria-label': attributes['aria-label'] as string | undefined,
            'aria-labelledby': labelId,
          },
        })
      }

      const open = isOpen()
      const disabled = fc.disabled

      const openWithHighlight = () => {
        highlighted.value = getSelectInitialHighlight(options, value)
        openMenu()
      }
      const selectValue = (optionValue: string | number) => {
        change(nextSelectValue(value, optionValue))
        highlighted.value = options.findIndex((option) => option.value === optionValue)
        if (!multiple) closeMenu()
      }
      const handleKeyDown = (event: KeyboardEvent) => {
        if (disabled) return
        const action = getSelectKeyAction(event.key, open)
        if (action === undefined) return
        event.preventDefault()
        if (action === 'open') {
          openWithHighlight()
        } else if (action === 'choose') {
          const option = options[highlighted.value]
          if (option && !option.disabled) selectValue(option.value)
        } else if (action === 'close') {
          closeMenu()
        } else {
          highlighted.value = moveSelectHighlight(options, highlighted.value, action)
        }
      }
      const handleClick = () => {
        if (disabled) return
        if (open) closeMenu()
        else openWithHighlight()
      }
      // Focus leaving the trigger closes the menu. Clicks inside the popover call
      // preventDefault on mousedown, so they never blur the trigger.
      const handleBlur = () => {
        if (open) closeMenu()
      }

      const label = getSelectDisplayLabel(options, value)
      const display: VNodeChild = slots.renderValue
        ? slots.renderValue({ value })
        : displayOf(label)
      const showPlaceholder = !slots.renderValue && label === null

      // Select's color/textColor are defaults - an item's own props override them.
      let index = -1
      const rows = nodes.map((node) => {
        const childProps = (node.props ?? {}) as RawProps
        if (childProps.value === undefined) return node
        index += 1
        const option = options[index]
        return cloneVNode(node, {
          id: selectOptionId(listboxId, index),
          selected: isSelectOptionSelected(value, option.value),
          highlighted: index === highlighted.value,
          multiple,
          size: fc.size,
          color: childProps.color ?? color,
          textColor: propOf(childProps, 'textColor', 'text-color') ?? textColor,
          onSelect: selectValue,
        })
      })

      return [
        h(
          Trigger,
          {
            ref: trigger,
            role: 'combobox',
            tabIndex: disabled ? -1 : 0,
            'aria-haspopup': 'listbox',
            'aria-expanded': open,
            'aria-controls': open ? listboxId : undefined,
            'aria-activedescendant': selectActiveDescendant(listboxId, open, highlighted.value),
            'aria-labelledby': labelId,
            'aria-describedby': fc['aria-describedby'],
            'aria-invalid': fc.error || undefined,
            'aria-required': fc.required || undefined,
            'aria-disabled': disabled || undefined,
            variant,
            sizeToken: fc.size,
            color,
            textColor,
            bg,
            error: fc.error,
            disabled,
            fullWidth: fc.fullWidth,
            borderRadius,
            open,
            id: fc.id,
            ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
            ...attributes,
            onClick: handleClick,
            onKeydown: handleKeyDown,
            onBlur: handleBlur,
          },
          () => [
            h(
              ValueArea,
              { autoWidth: props.autoWidth ?? false, ...mergeOverrides(slotProps?.valueArea) },
              () => [
                props.autoWidth
                  ? null
                  : h(
                      ValueGhost,
                      { 'aria-hidden': 'true', ...mergeOverrides(slotProps?.valueGhost) },
                      () => ghostOf(options, placeholder)
                    ),
                h(TriggerValue, mergeOverrides(slotProps?.value), () =>
                  showPlaceholder ? (placeholder ?? SELECT_EMPTY_TEXT) : display
                ),
              ]
            ),
            h(Icon, {
              name: props.iconName ?? (open ? 'expand_less' : 'expand_more'),
              size: fc.size,
              color: 'inherit',
              ...props.iconProps,
            }),
          ]
        ),
        props.name === undefined
          ? null
          : h('input', { type: 'hidden', name: props.name, value: selectFormValue(value) }),
        h(
          SelectPopover,
          {
            bg,
            surfaceRadius: borderRadius,
            minWidth: popoverMinWidth,
            open,
            anchorEl: anchor,
            anchorOrigin: selectAnchorOrigin,
            transformOrigin: selectTransformOrigin,
            onClose: closeMenu,
            disableScrollLock: true,
            disableAriaHidden: true,
            shouldAutoFocus: false,
            shouldTrapFocus: false,
            shouldEnforceFocus: false,
            shouldRestoreFocus: false,
          },
          () =>
            h(
              ListBox,
              {
                ...mergeOverrides(slotProps?.listbox),
                role: 'listbox',
                id: listboxId,
                'aria-multiselectable': multiple || undefined,
                'aria-labelledby': labelId,
                onMousedown: (event: MouseEvent) => event.preventDefault(),
              },
              () => rows
            )
        ),
      ]
    }
  },
  {
    name: 'Select',
    inheritAttrs: false,
    props: {
      ...declare(
        'value',
        'modelValue',
        'defaultValue',
        'placeholder',
        'borderRadius',
        'color',
        'textColor',
        'bg',
        'size',
        'variant',
        'iconName',
        'iconProps',
        'id',
        'name',
        'labelId',
        'slotProps',
        'style'
      ),
      native: flag,
      multiple: flag,
      autoWidth: flag,
      open: flag,
      defaultOpen: flag,
      disabled: flag,
      error: flag,
      fullWidth: flag,
      required: flag,
    },
    emits: {
      change: () => true,
      'update:modelValue': () => true,
      open: () => true,
      close: () => true,
      'update:open': () => true,
    },
    slots: {},
  }
)
