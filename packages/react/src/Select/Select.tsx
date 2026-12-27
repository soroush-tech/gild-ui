'use client'

import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { Icon, type IconName, type IconProps } from '../Icon'
import { Popover } from '../Popover'
import { NativeSelect } from '../NativeSelect'
import { type MenuItemProps } from '../MenuItem'
import type { SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import { useLiveValue } from '../style/hooks/useLiveValue'
import {
  mergeOverrides,
  type SlotProps,
  type StyleOverride,
} from '@gild-ui/react-core/style/overrides'
import { type Theme } from '@gild-ui/shared/theme/themes'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { themeDefault } from '@gild-ui/core/theme'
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
  type SelectPopoverStyleProps,
  type SelectTriggerProps,
} from '@gild-ui/shared/styles/Select'
import { useSelectPopover } from '@gild-ui/react-core/Select/hooks/useSelectPopover'
import { getOptionsFromChildren } from '@gild-ui/react-core/Select/utils/getOptionsFromChildren'
import type {
  SelectBackgroundToken,
  SelectColor,
  SelectProps,
  SelectSize,
  SelectSlot,
  SelectTextColor,
  SelectValue,
  SelectVariant,
} from '@gild-ui/react-core/Select/Select.types'

export type { SelectProps, SelectValue } from '@gild-ui/react-core/Select/Select.types'

// ─── Trigger ────────────────────────────────────────────────────────────────

const Trigger = styled('div', {
  name: 'Select',
  label: 'Select',
  shouldForwardProp: selectTriggerShouldForwardProp,
  systemProps: selectTriggerSystemProps,
})<SelectTriggerProps>(...selectTriggerStyles)

const ValueArea = styled('span', {
  name: 'Select',
  slot: 'valueArea',
  label: 'SelectValueArea',
  shouldForwardProp: selectValueAreaShouldForwardProp,
})<{ autoWidth: boolean }>(selectValueAreaStyles)

const ValueGhost = styled('span', {
  name: 'Select',
  slot: 'valueGhost',
  label: 'SelectValueGhost',
})(selectValueGhostStyles)

const TriggerValue = styled('span', { name: 'Select', slot: 'value', label: 'SelectValue' })(
  selectValueStyles
)

// ─── Popover ──────────────────────────────────────────────────────────────────

const SelectPopover = styled(Popover, {
  shouldForwardProp: selectPopoverShouldForwardProp,
})<Omit<SelectPopoverStyleProps, 'theme'>>(selectPopoverStyles)

const ListBox = styled('ul', { name: 'Select', slot: 'listbox', label: 'SelectListbox' })(
  selectListboxStyles
)

// ─── Component ────────────────────────────────────────────────────────────────

export function Select({
  children,
  native = false,
  multiple = false,
  autoWidth = false,
  value: valueProp,
  defaultValue,
  onChange,
  open: openProp,
  defaultOpen,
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
  // Left undefined so the trigger and rows fall back to the accent color's `main`.
  const textColor = fc.textColor

  const options = getOptionsFromChildren(children)

  const isControlledValue = valueProp !== undefined
  const [internalValue, setInternalValue] = useState<SelectValue>(
    selectInitialValue(defaultValue, multiple)
  )
  // Keep the value shape in sync with `multiple` - it can be toggled after mount, or the
  // provided value/defaultValue may not match - so selection logic always sees the right type.
  const value = resolveSelectValue(isControlledValue ? valueProp : internalValue, multiple)

  // Native path: delegate to NativeSelect (single-select) with derived string options.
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
        // The slots that have an element here: the frame, and the `<select>`, which shows the value as
        // the trigger's `value` does. The platform draws the list, so `listbox` and the value area have none.
        slotProps={{ root: slotProps?.root, select: slotProps?.value }}
        data-testid={dataTestid}
        // The accessible name, as on the custom listbox's trigger.
        selectProps={{ 'aria-label': ariaLabel, 'aria-labelledby': labelId }}
        {...spaceProps}
      />
    )
  }

  return (
    <NonNativeSelect
      options={options}
      value={value}
      onChangeValue={(next) => {
        if (!isControlledValue) {
          setInternalValue(next)
        }
        onChange?.(next)
      }}
      multiple={multiple}
      autoWidth={autoWidth}
      openProp={openProp}
      defaultOpen={defaultOpen}
      onOpen={onOpen}
      onClose={onClose}
      placeholder={placeholder}
      renderValue={renderValue}
      borderRadius={borderRadius}
      color={color}
      textColor={textColor}
      bg={bg}
      error={error}
      disabled={disabled}
      required={required}
      fullWidth={fullWidth}
      size={size}
      variant={variant}
      iconName={iconName}
      iconProps={iconProps}
      id={id}
      name={name}
      labelId={labelId}
      ariaLabel={ariaLabel}
      ariaDescribedby={fc['aria-describedby']}
      className={className}
      style={style}
      slotProps={slotProps}
      dataTestid={dataTestid}
      spaceProps={spaceProps}
    >
      {children}
    </NonNativeSelect>
  )
}

// Split out so hooks (popover, highlight) only run for the interactive listbox path -
// the native branch returns before any of them, keeping the rules of hooks satisfied.
interface NonNativeSelectProps {
  children: ReactNode
  options: ReturnType<typeof getOptionsFromChildren>
  value: SelectValue
  onChangeValue: (value: SelectValue) => void
  multiple: boolean
  autoWidth: boolean
  openProp?: boolean
  defaultOpen?: boolean
  onOpen?: () => void
  onClose?: () => void
  placeholder?: string
  renderValue?: (value: SelectValue) => ReactNode
  borderRadius?: keyof Theme['radii']
  color: SelectColor
  textColor?: SelectTextColor
  bg?: SelectBackgroundToken
  error: boolean
  disabled: boolean
  required: boolean
  fullWidth: boolean
  size: SelectSize
  variant: SelectVariant
  iconName?: IconName
  iconProps?: Omit<IconProps, 'name'>
  id?: string
  name?: string
  labelId?: string
  ariaLabel?: string
  ariaDescribedby?: string
  className?: string
  style?: StyleOverride
  slotProps?: SlotProps<SelectSlot>
  dataTestid?: string
  spaceProps: SpaceProps
}

function NonNativeSelect({
  children,
  options,
  value,
  autoWidth,
  onChangeValue,
  multiple,
  openProp,
  defaultOpen,
  onOpen,
  onClose,
  placeholder,
  renderValue,
  borderRadius,
  color,
  textColor,
  bg,
  error,
  disabled,
  required,
  fullWidth,
  size,
  variant: variantProp,
  iconName,
  iconProps,
  id,
  name,
  labelId,
  ariaLabel,
  ariaDescribedby,
  className,
  style,
  slotProps,
  dataTestid,
  spaceProps,
}: Readonly<NonNativeSelectProps>) {
  // The trigger element is kept in state (not a ref) so it can drive Popover's
  // `anchorEl` without reading a ref during render.
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null)
  const popoverMinWidth = useLiveValue(anchorEl?.offsetWidth ?? 0, 'px')
  const baseId = useId()
  const listboxId = `${baseId}-listbox`

  const { open, openMenu, closeMenu } = useSelectPopover({
    open: openProp,
    defaultOpen,
    onOpen,
    onClose,
  })

  const [highlightedIndex, setHighlightedIndex] = useState(-1)

  const openWithHighlight = () => {
    setHighlightedIndex(getSelectInitialHighlight(options, value))
    openMenu()
  }

  const selectValue = (optionValue: string | number) => {
    onChangeValue(nextSelectValue(value, optionValue))
    setHighlightedIndex(options.findIndex((option) => option.value === optionValue))
    if (!multiple) {
      closeMenu()
    }
  }

  const selectHighlighted = () => {
    const option = options[highlightedIndex]
    if (option && !option.disabled) {
      selectValue(option.value)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) {
      return
    }
    const action = getSelectKeyAction(event.key, open)
    if (action === undefined) {
      return
    }
    event.preventDefault()
    if (action === 'open') {
      openWithHighlight()
    } else if (action === 'choose') {
      selectHighlighted()
    } else if (action === 'close') {
      closeMenu()
    } else {
      setHighlightedIndex((index) => moveSelectHighlight(options, index, action))
    }
  }

  const handleTriggerClick = () => {
    if (disabled) {
      return
    }
    if (open) {
      closeMenu()
    } else {
      openWithHighlight()
    }
  }

  // Focus leaving the trigger closes the menu. Clicks inside the popover call
  // preventDefault on mousedown, so they never blur the trigger.
  const handleBlur = () => {
    if (open) {
      closeMenu()
    }
  }

  const label = getSelectDisplayLabel(options, value)
  const display = renderValue ? renderValue(value) : label
  const showPlaceholder = !renderValue && label === null
  const activeDescendant = selectActiveDescendant(listboxId, open, highlightedIndex)

  const childArray = Children.toArray(children)
  const isOptionChild = (child: ReactNode) =>
    isValidElement(child) && (child.props as MenuItemProps).value !== undefined
  const renderedItems = childArray.map((child, position) => {
    if (!isOptionChild(child)) {
      return child
    }
    // Options keep source order, so the count of preceding option children is this row's index.
    const index = childArray.slice(0, position).filter(isOptionChild).length
    const option = options[index]
    // Select's color/textColor are defaults - an item's own props override them.
    const childProps = (child as ReactElement<MenuItemProps>).props
    return cloneElement(child as ReactElement<MenuItemProps>, {
      id: selectOptionId(listboxId, index),
      selected: isSelectOptionSelected(value, option.value),
      highlighted: index === highlightedIndex,
      multiple,
      size,
      color: childProps.color ?? color,
      textColor: childProps.textColor ?? textColor,
      onSelect: selectValue,
    })
  })

  return (
    <>
      <Trigger
        ref={setAnchorEl}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={activeDescendant}
        aria-labelledby={labelId}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedby}
        aria-invalid={error || undefined}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
        variant={variantProp}
        sizeToken={size}
        color={color}
        textColor={textColor}
        bg={bg}
        error={error}
        disabled={disabled}
        fullWidth={fullWidth}
        borderRadius={borderRadius}
        open={open}
        id={id}
        {...mergeOverrides(slotProps?.root, { style, className })}
        data-testid={dataTestid}
        onClick={handleTriggerClick}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        {...spaceProps}
      >
        <ValueArea autoWidth={autoWidth} {...slotProps?.valueArea}>
          {!autoWidth && (
            <ValueGhost aria-hidden {...slotProps?.valueGhost}>
              {options.map((option) => (
                <span key={String(option.value)}>{option.label}</span>
              ))}
              {placeholder !== undefined && <span>{placeholder}</span>}
            </ValueGhost>
          )}
          <TriggerValue {...slotProps?.value}>
            {showPlaceholder ? (placeholder ?? SELECT_EMPTY_TEXT) : display}
          </TriggerValue>
        </ValueArea>
        <Icon
          name={iconName ?? (open ? 'expand_less' : 'expand_more')}
          size={size}
          color="inherit"
          {...iconProps}
        />
      </Trigger>
      {name !== undefined && <input type="hidden" name={name} value={selectFormValue(value)} />}
      <SelectPopover
        bg={bg}
        surfaceRadius={borderRadius}
        minWidth={popoverMinWidth}
        open={open}
        anchorEl={anchorEl}
        anchorOrigin={selectAnchorOrigin}
        transformOrigin={selectTransformOrigin}
        onClose={closeMenu}
        disableScrollLock
        disableAriaHidden
        shouldAutoFocus={false}
        shouldTrapFocus={false}
        shouldEnforceFocus={false}
        shouldRestoreFocus={false}
      >
        <ListBox
          {...slotProps?.listbox}
          role="listbox"
          id={listboxId}
          aria-multiselectable={multiple || undefined}
          aria-labelledby={labelId}
          onMouseDown={(event) => event.preventDefault()}
        >
          {renderedItems}
        </ListBox>
      </SelectPopover>
    </>
  )
}
