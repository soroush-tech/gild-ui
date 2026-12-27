'use client'

import {
  Children,
  cloneElement,
  isValidElement,
  useContext,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { computeAnchoredPosition, type PlacementRect } from '@gild-ui/shared/dom/anchoredPlacement'
import { selectKeyActions, selectOrigins } from '@gild-ui/shared/logic/Select'
import { popoverMargin } from '@gild-ui/shared/styles/Popover'
import {
  SELECT_EMPTY_TEXT,
  getSelectDisplayLabel,
  getSelectInitialHighlight,
  isSelectOptionSelected,
  nextSelectValue,
  resolveSelectValue,
  selectActiveDescendant,
  selectFormValue,
  selectInitialValue,
  selectNativeOptions,
  selectNativeValue,
  selectOptionId,
  selectTriggerShouldForwardProp,
  selectTriggerSystemProps,
  selectValueAreaShouldForwardProp,
  type SelectOption,
} from '@gild-ui/shared/styles/Select'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import {
  AnchorLayer,
  BasePressable,
  BaseScrollView,
  BaseText,
  BaseView,
  HiddenInput,
  TextScope,
  keepFocusProps,
  nativeRole,
  select,
  useAnchoredLayout,
  useKeyActions,
  useLiveNumber,
  useMenuFocusLeave,
  type AnchoredLayoutContext,
} from '../base'
import { MenuLayer } from '../base/MenuLayer'
import type { BaseTextInputProps } from '../base/types'
import { useTheme } from '../engine/styleEngine'
import { FormControlContext } from '../FormControl/FormControlContext'
import { useFormControl } from '../FormControl/useFormControl'
import { Icon } from '../Icon'
import { NativeSelect } from '../NativeSelect/NativeSelect'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  selectListboxStyles,
  selectPaperStyles,
  selectTone,
  selectTriggerStyles,
  selectValueAreaStyles,
  selectValueGhostStyles,
  selectValueStyles,
  type SelectPlaced,
  type SelectTriggerStyleProps,
} from './Select.styles'
import type { MenuItemProps } from '@gild-ui/react-core/MenuItem/MenuItem.types'
import type { SelectProps, SelectValue } from '@gild-ui/react-core/Select/Select.types'

// --- The field ----------------------------------------------------------------

// The field a press opens: the web's `role="combobox"` box, which the keys work, and a phone's
// pressable. `disabled` reaches it, so neither platform presses a disabled field.
const SelectTrigger = styled(BasePressable, {
  name: 'Select',
  label: 'Select',
  shouldForwardProp: (prop, isAttribute) =>
    prop === 'disabled' || selectTriggerShouldForwardProp(prop, isAttribute),
  systemProps: systemParsers(selectTriggerSystemProps),
})<
  SelectTriggerStyleProps &
    // A phone's screen reader names the field and reads its hint from these, as a text field's.
    Pick<BaseTextInputProps, 'accessibilityLabel' | 'accessibilityHint'>
>(...selectTriggerStyles)

const ValueArea = styled(BaseView, {
  name: 'Select',
  slot: 'valueArea',
  label: 'SelectValueArea',
  shouldForwardProp: selectValueAreaShouldForwardProp,
})<Pick<SelectProps, 'autoWidth'>>(selectValueAreaStyles)

const ValueGhost = styled(BaseView, {
  name: 'Select',
  slot: 'valueGhost',
  label: 'SelectValueGhost',
})(selectValueGhostStyles)

// A label of the ghost: one line, as the value is.
const GhostLabel = styled(BaseText, { label: 'SelectGhostLabel' })()

const TriggerValue = styled(BaseText, { name: 'Select', slot: 'value', label: 'SelectValue' })(
  selectValueStyles
)

// --- The list -----------------------------------------------------------------

const SelectPaper = styled(BaseView, {
  label: 'SelectPaper',
  shouldForwardProp: createShouldForwardProp(['bg', 'surfaceRadius', 'placed']),
})(...selectPaperStyles)

// The list is what scrolls, as the web's `ul` of `@gild-ui/react` is: its slot's `maxHeight` is the
// height past which the options scroll, on both platforms.
const ListBox = styled(BaseScrollView, {
  name: 'Select',
  slot: 'listbox',
  label: 'SelectListbox',
  shouldForwardProp: createShouldForwardProp(['surfaceRadius']),
})(selectListboxStyles)

/** The options of `MenuItem` children: each child with a `value`, in order, its label and whether it is off. */
const optionsOf = (children: ReactNode): SelectOption<ReactNode>[] =>
  Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return []
    const props = child.props as MenuItemProps
    if (props.value === undefined) return []
    return [{ value: props.value, label: props.children, disabled: props.disabled ?? false }]
  })

const isOption = (child: ReactNode) =>
  isValidElement(child) && (child.props as MenuItemProps).value !== undefined

// A phone measures the field in the window to place the list: it must not be left out of its views.
const measured = select<Record<string, unknown>>({ web: {}, native: { collapsable: false } })

/**
 * A form select: a `role="combobox"` field that shows the chosen label and opens the list of its
 * `MenuItem` children under it, along its start edge, flipped for want of room, at least as wide as
 * it. A press on an option chooses it: one closes the list, several (`multiple`) keep it open. On the
 * web ArrowDown and ArrowUp open the list and move its highlight (`aria-activedescendant`), Home and End
 * go to its ends, Enter and Space choose, Escape closes, and the focus leaving the field closes it; on a
 * phone the list is drawn over the screens, and a press beside it or the back button closes it. `native`
 * renders `NativeSelect` (single-select). It takes the field state of the `FormControl` and `Form`
 * around it. Its props are `@gild-ui/react`'s.
 */
export function Select({
  children,
  native = false,
  multiple = false,
  autoWidth = false,
  value: valueProp,
  defaultValue,
  onChange,
  open: openProp,
  defaultOpen = false,
  onOpen,
  onClose,
  placeholder,
  renderValue,
  borderRadius,
  color: colorProp,
  textColor: textColorProp,
  bg: bgProp,
  disabled: disabledProp,
  error: errorProp,
  fullWidth: fullWidthProp,
  required: requiredProp,
  size: sizeProp,
  variant: variantProp,
  iconName,
  iconProps,
  id: idProp,
  name,
  labelId: labelIdProp,
  'aria-label': ariaLabel,
  className,
  style,
  slotProps,
  'data-testid': dataTestid,
  ...spaceProps
}: Readonly<SelectProps>) {
  const field = useContext(FormControlContext)
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp,
    fullWidth: fullWidthProp,
    color: colorProp,
    textColor: textColorProp,
  })
  const { id, error, disabled, required, size, fullWidth } = fc
  // A combobox is no native control, so its `FormLabel` names it through `aria-labelledby`.
  const labelId = labelIdProp ?? fc.labelId
  const theme = useTheme()
  const color = fc.color ?? themeDefault(theme, 'color', 'primary')
  // None is the controls' paper (or the theme's `defaults.inputBg`), which the styles read.
  const bg = bgProp
  const variant = variantProp ?? themeDefault(theme, 'inputVariant', 'default')
  // Left undefined so the field and its options fall back to the accent color's `main`.
  const textColor = fc.textColor
  const tone = selectTone(theme, { color, textColor })
  const options = optionsOf(children)

  const isControlledValue = valueProp !== undefined
  const [internalValue, setInternalValue] = useState<SelectValue>(() =>
    selectInitialValue(defaultValue, multiple)
  )
  // The value in the shape `multiple` asks for, which it can change after mount.
  const value = resolveSelectValue(isControlledValue ? valueProp : internalValue, multiple)
  const isControlledOpen = openProp !== undefined
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const open = isControlledOpen ? openProp : internalOpen
  const [highlight, setHighlight] = useState(-1)
  const triggerRef = useRef<unknown>(null)
  const listboxId = `${useId()}-listbox`

  // The spacing token in pixels (points on a phone): the least room between the list and the edges.
  const margin = popoverMargin(theme, 2) as number
  const { placement, surfaceRef, surfaceProps, layerProps } = useAnchoredLayout({
    isOpen: open && !native,
    anchor: () => triggerRef.current,
    compute: ({ anchorRect, surfaceSize, viewport, isRtl }: AnchoredLayoutContext) => {
      // The field is always there while the list is shown.
      const context = { anchorRect: anchorRect as PlacementRect, surfaceSize, viewport, isRtl }
      const at = computeAnchoredPosition({ context, origins: selectOrigins(context), margin })
      return { ...at, minWidth: context.anchorRect.width } satisfies SelectPlaced
    },
  })
  // The list's least width is a CSS variable on the web: its class stays the same as the width changes.
  const minWidth = useLiveNumber(placement?.minWidth ?? 0)

  const openList = () => {
    setHighlight(getSelectInitialHighlight(options, value))
    if (!isControlledOpen) setInternalOpen(true)
    onOpen?.()
  }
  const closeList = () => {
    if (!isControlledOpen) setInternalOpen(false)
    onClose?.()
  }
  const choose = (optionValue: string | number) => {
    const next = nextSelectValue(value, optionValue)
    if (!isControlledValue) setInternalValue(next)
    onChange?.(next)
    setHighlight(options.findIndex((option) => option.value === optionValue))
    if (!multiple) closeList()
  }

  // The keys of the web: the arrows, Home, End, Enter, Space and Escape. A phone reports none.
  const keys = useKeyActions(
    selectKeyActions({
      isOpen: open,
      isDisabled: disabled,
      options,
      highlight,
      onOpen: openList,
      onClose: closeList,
      onChoose: choose,
      onHighlight: setHighlight,
    })
  )
  // The focus leaving the field closes the list on the web; a press of the list keeps it there.
  const focusLeave = useMenuFocusLeave(open, closeList)

  // The native path: `NativeSelect`, single-select, with the options' labels as text.
  if (native) {
    return (
      <NativeSelect
        options={selectNativeOptions(options)}
        value={selectNativeValue(valueProp)}
        defaultValue={selectNativeValue(defaultValue)}
        onChange={onChange}
        placeholder={placeholder}
        borderRadius={borderRadius}
        color={colorProp}
        textColor={textColorProp}
        bg={bg}
        disabled={disabledProp}
        error={errorProp}
        fullWidth={fullWidthProp}
        required={requiredProp}
        size={sizeProp}
        variant={variant}
        iconName={iconName}
        iconProps={iconProps}
        id={idProp}
        name={name}
        className={className}
        style={style}
        // The slots with an element there: the frame, and the `<select>`, which shows the value.
        slotProps={{ root: slotProps?.root, select: slotProps?.value }}
        data-testid={dataTestid}
        // The accessible name, as on the field of the list.
        selectProps={{ 'aria-label': ariaLabel, 'aria-labelledby': labelId }}
        {...spaceProps}
      />
    )
  }

  const label = getSelectDisplayLabel(options, value)
  const display = renderValue ? renderValue(value) : label
  const showsPlaceholder = !renderValue && label === null

  const childArray = Children.toArray(children)
  const rows = childArray.map((child, position) => {
    if (!isOption(child)) return child
    // Options keep their order, so the count of options before this one is its index.
    const index = childArray.slice(0, position).filter(isOption).length
    const row = child as ReactElement<MenuItemProps>
    // The select's color and textColor are defaults: an option's own win.
    return cloneElement(row, {
      id: selectOptionId(listboxId, index),
      selected: isSelectOptionSelected(value, options[index].value),
      highlighted: index === highlight,
      multiple,
      size,
      color: row.props.color ?? color,
      textColor: row.props.textColor ?? textColor,
      onSelect: choose,
    })
  })

  return (
    <>
      <SelectTrigger
        {...mergeOverrides(slotProps?.root, { style, className })}
        ref={triggerRef}
        as="div"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={selectActiveDescendant(listboxId, open, highlight)}
        aria-labelledby={labelId}
        aria-label={ariaLabel}
        aria-describedby={fc['aria-describedby']}
        aria-invalid={error || undefined}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
        // A phone has no `<label for>` and no `aria-describedby`: its screen reader names the field by
        // its FormLabel's text and reads its FormHelperText's text as a hint.
        accessibilityLabel={field?.labelText}
        accessibilityHint={field?.helperText}
        data-testid={dataTestid}
        variant={variant}
        sizeToken={size}
        color={color}
        textColor={textColor}
        bg={bg}
        error={error}
        disabled={disabled}
        fullWidth={fullWidth}
        borderRadius={borderRadius}
        open={open}
        {...measured}
        {...keys}
        {...focusLeave}
        onClick={() => (open ? closeList() : openList())}
        {...spaceProps}
      >
        <TextScope
          color={tone}
          fontSize={theme.sizes[size].fontSize}
          lineHeight="base"
          fontFamily="body"
        >
          <ValueArea {...mergeOverrides(slotProps?.valueArea)} autoWidth={autoWidth}>
            {!autoWidth && (
              <ValueGhost {...mergeOverrides(slotProps?.valueGhost)} aria-hidden>
                {options.map((option) => (
                  <GhostLabel key={String(option.value)} lines={1}>
                    {option.label}
                  </GhostLabel>
                ))}
                {placeholder !== undefined && <GhostLabel lines={1}>{placeholder}</GhostLabel>}
              </ValueGhost>
            )}
            <TriggerValue {...mergeOverrides(slotProps?.value)} lines={1}>
              {showsPlaceholder ? (placeholder ?? SELECT_EMPTY_TEXT) : display}
            </TriggerValue>
          </ValueArea>
          <Icon
            name={iconName ?? (open ? 'expand_less' : 'expand_more')}
            size={size}
            color="inherit"
            {...iconProps}
          />
        </TextScope>
      </SelectTrigger>
      {name !== undefined && <HiddenInput name={name} value={selectFormValue(value)} />}
      {open && (
        <MenuLayer layer="modal" onClose={closeList}>
          <AnchorLayer {...layerProps}>
            <SelectPaper
              ref={surfaceRef}
              bg={bg}
              surfaceRadius={borderRadius}
              placed={placement && { ...placement, minWidth }}
              {...surfaceProps}
              // A press of the mouse on the list must not take the focus from the field.
              {...keepFocusProps}
            >
              <ListBox
                {...mergeOverrides(slotProps?.listbox)}
                surfaceRadius={borderRadius}
                as="ul"
                id={listboxId}
                role={nativeRole('listbox')}
                aria-multiselectable={multiple || undefined}
                aria-labelledby={labelId}
                aria-label={ariaLabel}
              >
                {rows}
              </ListBox>
            </SelectPaper>
          </AnchorLayer>
        </MenuLayer>
      )}
    </>
  )
}
