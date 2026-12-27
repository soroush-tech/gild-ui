import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useId,
  useState,
  type ReactElement,
} from 'react'
import { ScrollView, type LayoutChangeEvent } from 'react-native'
import { at, state } from '@umber-style/react-native'
import { themeDefault } from '@gild-ui/core/theme'
import {
  SELECT_EMPTY_TEXT,
  getSelectDisplayLabel,
  isSelectOptionSelected,
  nextSelectValue,
  resolveSelectValue,
  selectAnchorOrigin,
  selectInitialValue,
  selectOptionId,
  selectPopoverShouldForwardProp,
  selectPopoverStyles,
  selectTransformOrigin,
  selectTriggerShouldForwardProp,
  selectTriggerSystemProps,
  type SelectTriggerProps,
} from '@gild-ui/shared/styles/Select'
import type { SelectValue } from '@gild-ui/shared/props/Select'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { useSelectPopover } from '@gild-ui/react-core/Select/hooks/useSelectPopover'
import { getOptionsFromChildren } from '@gild-ui/react-core/Select/utils/getOptionsFromChildren'
import type { SelectProps } from '@gild-ui/react-core/Select/Select.types'
import type { MenuItemProps } from '@gild-ui/react-core/MenuItem/MenuItem.types'
import { Icon } from '../Icon'
import { Popover } from '../Popover'
import { getInputPaper } from '@gild-ui/shared/styles/inputStyles'

// The phone's Select, over the same props as the web's: a field a finger presses - the platform
// `Pressable`, `role="combobox"` with `aria-expanded` - showing the chosen label, and the list of its
// `MenuItem`s in a `Popover` drawn into the app's `PortalHost`, under the field and at least as wide as
// it (the popover measures the field in the window and flips above it for want of room). The options
// are the `MenuItem`s' own `Pressable`s, `role="option"` with `aria-selected`, in a `ScrollView`. A
// press on the field opens and closes the list, a press on an option chooses it - one closes the list,
// several (`multiple`) keep it open - and a press outside closes it. A phone has no keys to walk the
// list with, so no row is highlighted, and no `<select>` of its own: `native` is accepted and the list
// is this one. `name` has no form to go to; a phone has no `aria-describedby`.

type TriggerStyle = SelectTriggerProps & { theme: StyleTheme }

const borderColor = ({ theme, color, error }: TriggerStyle, key: 'light' | 'main') =>
  error ? theme.palette.error.main : theme.palette[color][key]

const SelectTrigger = styled('button', {
  name: 'Select',
  label: 'Select',
  shouldForwardProp: selectTriggerShouldForwardProp,
  systemProps: selectTriggerSystemProps,
})<SelectTriggerProps & { onLayout: (event: LayoutChangeEvent) => void }>((root: TriggerStyle) => {
  const { theme, variant, borderRadius, bg, sizeToken, fullWidth, disabled, open } = root
  const s = theme.sizes[sizeToken]
  const outline = { borderStyle: 'solid', borderColor: borderColor(root, 'light') } as const
  const borders = {
    outlined: { borderWidth: theme.borderWidths.thin, ...outline },
    underline: { borderBottomWidth: theme.borderWidths.thin, ...outline },
    default: {},
    text: {},
  }
  return {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space[1],
    minWidth: themeDefault(theme, 'inputMinWidth', '12rem'),
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingStart: theme.space[s.paddingLeft],
    paddingEnd: theme.space[s.paddingRight],
    backgroundColor: variant === 'text' ? 'transparent' : getInputPaper(theme, bg),
    ...borders[variant],
    ...((variant === 'default' || variant === 'outlined') && borderRadius
      ? { borderRadius: theme.radii[borderRadius] }
      : {}),
    ...(fullWidth ? { width: '100%' } : { alignSelf: 'flex-start' }),
    ...(disabled ? { opacity: 0.5 } : {}),
    // The field takes its accent while its list is open, and while a finger holds it.
    ...(open ? { borderColor: borderColor(root, 'main') } : {}),
    ...at(state('pressed'), { borderColor: borderColor(root, 'main') }),
  } as const
})

// The value area: the ghost stack of every label over the visible value, in one column - so the field
// is as wide as its widest label - or the value alone with `autoWidth`.
const ValueArea = styled('div', { name: 'Select', slot: 'valueArea', label: 'SelectValueArea' })({
  flex: 1,
  minWidth: 0,
})

// Every label, of no height and unseen: the widest sets the width.
const ValueGhost = styled('div', { name: 'Select', slot: 'valueGhost', label: 'SelectValueGhost' })(
  {
    height: 0,
    overflow: 'hidden',
    opacity: 0,
  }
)

const GhostLabel = styled('span', { label: 'SelectGhostLabel' })<{ numberOfLines: number }>({})

const TriggerValue = styled('span', {
  name: 'Select',
  slot: 'value',
  label: 'SelectValue',
  shouldForwardProp: (prop: string) => prop !== 'tone' && prop !== 'sizeToken',
})<{ tone: string; sizeToken: keyof Theme['sizes']; numberOfLines: number }>(
  ({ theme, tone, sizeToken }) => ({
    color: tone,
    fontSize: theme.fontSizes[theme.sizes[sizeToken].fontSize],
  })
)

// The list's surface: the field's background and radius, at least as wide as the field.
const SelectPopover = styled(Popover, { shouldForwardProp: selectPopoverShouldForwardProp })(
  selectPopoverStyles
)

const ListBox = styled(ScrollView, { name: 'Select', slot: 'listbox', label: 'SelectListbox' })(
  ({ theme }: { theme: StyleTheme }) => ({
    flexGrow: 0,
    paddingTop: theme.space[1],
    paddingBottom: theme.space[1],
    // The web's 16rem.
    maxHeight: 256,
  })
)

/**
 * @description A form select: a field a finger presses, which opens the list of its `MenuItem`
 * children over the screens, under the field, through the app's `PortalHost`. It chooses one value, or
 * several with `multiple`, and takes the field state of the `FormControl` and `Form` around it.
 */
export function Select({
  children,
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
  labelId: labelIdProp,
  'aria-label': ariaLabel,
  className,
  style,
  slotProps,
  'data-testid': dataTestid,
  // A phone has no `<select>` and no form: accepted and not used.
  native: _native,
  name: _name,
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
  const { error, disabled, required, size, fullWidth } = fc
  // The field names itself by its `FormLabel` while one is rendered.
  const labelId = labelIdProp ?? fc.labelId
  const theme = useTheme()
  const color = fc.color ?? themeDefault(theme, 'color', 'primary')
  // None is the controls' paper (or the theme's `defaults.inputBg`), which the styles read.
  const bg = bgProp
  const variant = variantProp ?? themeDefault(theme, 'inputVariant', 'default')
  const textColor = fc.textColor
  const tone = textColor ? theme.text[textColor] : theme.palette[color].main
  const listboxId = `${useId()}-listbox`

  const options = getOptionsFromChildren(children)
  const isControlledValue = valueProp !== undefined
  const [internalValue, setInternalValue] = useState<SelectValue>(() =>
    selectInitialValue(defaultValue, multiple)
  )
  const value = resolveSelectValue(isControlledValue ? valueProp : internalValue, multiple)

  const { open, openMenu, closeMenu } = useSelectPopover({
    open: openProp,
    defaultOpen,
    onOpen,
    onClose,
  })

  // The field's native view, which the popover measures in the window, and its width, the list's least.
  const [field, setField] = useState<unknown>(null)
  const [width, setWidth] = useState(0)
  const fieldRef = useCallback((node: unknown) => setField(node), [])

  const selectValue = (optionValue: string | number) => {
    const next = nextSelectValue(value, optionValue)
    if (!isControlledValue) setInternalValue(next)
    onChange?.(next)
    if (!multiple) closeMenu()
  }

  const label = getSelectDisplayLabel(options, value)
  const display = renderValue ? renderValue(value) : label
  const showPlaceholder = !renderValue && label === null

  // Select's color/textColor are defaults - an item's own props override them.
  const childArray = Children.toArray(children)
  const isOption = (child: unknown): child is ReactElement<MenuItemProps> =>
    isValidElement(child) && (child.props as MenuItemProps).value !== undefined
  const rows = childArray.map((child, position) => {
    if (!isOption(child)) return child
    // Options keep source order, so the count of preceding options is this row's index.
    const index = childArray.slice(0, position).filter(isOption).length
    const option = options[index]
    const childProps = child.props
    return cloneElement(child, {
      id: selectOptionId(listboxId, index),
      selected: isSelectOptionSelected(value, option.value),
      multiple,
      size,
      color: childProps.color ?? color,
      textColor: childProps.textColor ?? textColor,
      onSelect: selectValue,
    })
  })

  return (
    <>
      <SelectTrigger
        ref={fieldRef}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        aria-label={ariaLabel}
        aria-invalid={error || undefined}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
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
        id={fc.id}
        {...mergeOverrides(slotProps?.root, { style, className })}
        data-testid={dataTestid}
        onClick={() => {
          // The field filters `disabled` out (it is a style of its own): a press is ignored here.
          if (disabled) return
          if (open) closeMenu()
          else openMenu()
        }}
        onLayout={({ nativeEvent }: LayoutChangeEvent) => setWidth(nativeEvent.layout.width)}
        {...spaceProps}
      >
        <ValueArea {...mergeOverrides(slotProps?.valueArea)}>
          {!autoWidth && (
            <ValueGhost {...mergeOverrides(slotProps?.valueGhost)} aria-hidden>
              {options.map((option) => (
                <GhostLabel key={String(option.value)} numberOfLines={1}>
                  {option.label}
                </GhostLabel>
              ))}
              {placeholder !== undefined && (
                <GhostLabel numberOfLines={1}>{placeholder}</GhostLabel>
              )}
            </ValueGhost>
          )}
          {/* The value, in a `Text` of the field's color: a label that is not text sits in it. */}
          <TriggerValue
            {...mergeOverrides(slotProps?.value)}
            tone={tone}
            sizeToken={size}
            numberOfLines={1}
          >
            {showPlaceholder ? (placeholder ?? SELECT_EMPTY_TEXT) : display}
          </TriggerValue>
        </ValueArea>
        <Icon
          name={iconName ?? (open ? 'expand_less' : 'expand_more')}
          size={size}
          color={textColor}
          {...iconProps}
        />
      </SelectTrigger>
      <SelectPopover
        bg={bg}
        surfaceRadius={borderRadius}
        minWidth={width}
        open={open}
        anchorEl={() => field as HTMLElement}
        anchorOrigin={selectAnchorOrigin}
        transformOrigin={selectTransformOrigin}
        onClose={closeMenu}
      >
        <ListBox
          {...mergeOverrides(slotProps?.listbox)}
          id={listboxId}
          // A phone has no listbox role, nor a list several of whose options are chosen: its options
          // are a list, each saying whether it is selected.
          role="list"
          aria-labelledby={labelId}
          aria-label={ariaLabel}
        >
          {rows}
        </ListBox>
      </SelectPopover>
    </>
  )
}
