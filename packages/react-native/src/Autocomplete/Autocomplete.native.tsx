import type { PressableProps } from 'react-native'
import { useCallback, useEffect, useId, useState, type SyntheticEvent } from 'react'
import { ScrollView } from 'react-native'
import { at, state as pressState } from '@umber-style/react-native'
import { space } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { themeDefault } from '@gild-ui/core/theme'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  autocompleteEmptyValue,
  autocompleteHasStatus,
  autocompleteIndicatorLabel,
  autocompleteOptionLabel,
  autocompleteWidthStyles,
  createAutocomplete,
  filterAutocompleteOptions,
  groupAutocompleteOptions,
  isAutocompleteOptionEqual,
  resolveAutocomplete,
  type AutocompleteKeyEvent,
} from '@gild-ui/shared/styles/Autocomplete'
import type { AutocompleteValue, AutocompleteVariant } from '@gild-ui/shared/props/Autocomplete'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { alpha, styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import type { AutocompleteProps } from '@gild-ui/react-core/Autocomplete/Autocomplete.types'
import { Chip } from '../Chip'
import { Icon } from '../Icon'
import { Portal } from '../Portal'
import { nativeShadow } from '../Paper/elevation'
import { getInputPaper } from '@gild-ui/shared/styles/inputStyles'

// The phone's Autocomplete, over the same props as the web's: a frame (a `View`) around the chips of a
// multiple field, the platform's `TextInput` and its two controls, and the list drawn into the app's
// `PortalHost`, over the screens, under the field. The field is measured where it sits in the window
// (`measureInWindow`), and so is the host's layer, so the list is placed in the layer's coordinates,
// as wide as the field at the least. The options are `Pressable`s with `role="option"` and
// `aria-selected`, in a `ScrollView` that lets a press through to them while the keyboard is up
// (`keyboardShouldPersistTaps="handled"`). A phone has no arrow keys, Home, End or Escape, so no
// highlight: the field opens its list on focus and on typing, a press chooses, the arrow opens and
// closes it, the keyboard's submit takes free text, and its Backspace in an empty multiple field takes
// the last chip off. `name`, `required` (but its `aria-required`) and `aria-describedby` have no form
// to go to on a phone; `layer` is the stacking of the list in the host.

/** A native view, measured where it sits in the window. */
interface Measurable {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void
}

/** Where the list goes in the host's layer: under the field, as wide as it at the least. */
interface Placement {
  top: number
  left: number
  width: number
}

/** A key the platform's input reports: its name, in the event's `nativeEvent`. */
type KeyPress = SyntheticEvent & { nativeEvent: { key: string } }

interface RootStyle {
  color: keyof Theme['palette']
  textColor?: keyof Theme['text']
  borderRadius?: keyof Theme['radii']
  variant: AutocompleteVariant
  isError: boolean
  isDisabled: boolean
  isFullWidth: boolean
  /** Whether the field has the focus: the frame is told, as it reports no focus of its own. */
  focused: boolean
  onLayout: () => void
}

const borderColor = (theme: StyleTheme, { color, isError }: RootStyle, key: 'light' | 'main') =>
  isError ? theme.palette.error.main : theme.palette[color][key]

const AutocompleteRoot = styled('div', {
  name: 'Autocomplete',
  label: 'Autocomplete',
  shouldForwardProp: createShouldForwardProp([
    ...props,
    'color',
    'textColor',
    'borderRadius',
    'variant',
    'isError',
    'isDisabled',
    'isFullWidth',
    'focused',
  ]),
  systemProps: [space, autocompleteWidthStyles],
})<RootStyle>(
  // Named here, so the frame keeps the focus the field tells it of.
  at(pressState('focused'), {}),
  ({ theme, ...root }: RootStyle & { theme: StyleTheme }) => {
    const { variant, borderRadius, isFullWidth, isDisabled } = root
    const outline = {
      borderStyle: 'solid',
      borderColor: borderColor(theme, root, 'light'),
    } as const
    const borders = {
      outlined: { borderWidth: theme.borderWidths.thin, ...outline },
      underline: { borderBottomWidth: theme.borderWidths.thin, ...outline },
      default: {},
      text: {},
    }
    return {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.space[1],
      minWidth: themeDefault(theme, 'inputMinWidth', '12rem'),
      backgroundColor: getInputPaper(theme),
      ...borders[variant],
      ...((variant === 'default' || variant === 'outlined') && borderRadius
        ? { borderRadius: theme.radii[borderRadius] }
        : {}),
      ...(isFullWidth ? { width: '100%' } : { alignSelf: 'flex-start' }),
      ...(isDisabled ? { opacity: 0.5 } : {}),
      ...at(pressState('focused'), { borderColor: borderColor(theme, root, 'main') }),
    } as const
  }
)

// The chips of a multiple field, in the frame's row.
const AutocompleteTags = styled('div', {
  name: 'Autocomplete',
  slot: 'tags',
  label: 'AutocompleteTags',
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row' as const,
  flexWrap: 'wrap' as const,
  gap: theme.space[1],
  paddingLeft: theme.space[1],
}))

const AutocompleteInput = styled('input', {
  name: 'Autocomplete',
  slot: 'input',
  label: 'AutocompleteInput',
  shouldForwardProp: (prop: string) => !['sizeToken', 'tone'].includes(prop),
})<{
  sizeToken: keyof Theme['sizes']
  tone: string
  placeholderTextColor: ReturnType<typeof alpha>
  onKeyPress: (event: KeyPress) => void
  onSubmitEditing: (event: SyntheticEvent) => void
}>(({ theme, sizeToken, tone }) => {
  const s = theme.sizes[sizeToken]
  return {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 96,
    minWidth: 0,
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    color: tone,
  }
})

// A fingertip wide, a box round the glyph that draws nothing, so the clear and the pop-up indicator side
// by side never take each other's presses; their `hitSlop` makes each a fingertip tall.
const indicatorStyles = ({ theme }: { theme: StyleTheme }) => ({
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  width: TOUCH_TARGET,
  height: theme.icon.lg,
  borderRadius: 999,
  opacity: 0.8,
  ...at(pressState('pressed'), { opacity: 1 }),
})

const AutocompleteClear = styled('button', {
  name: 'Autocomplete',
  slot: 'clearIndicator',
  label: 'AutocompleteClearIndicator',
})<Pick<PressableProps, 'hitSlop'>>(indicatorStyles)

const AutocompletePopupIndicator = styled('button', {
  name: 'Autocomplete',
  slot: 'popupIndicator',
  label: 'AutocompletePopupIndicator',
})<Pick<PressableProps, 'hitSlop'>>(indicatorStyles)

// Over the whole of the host, letting a touch through where the list is not.
const AutocompleteLayer = styled('div', {
  label: 'AutocompleteLayer',
  shouldForwardProp: createShouldForwardProp(['layer']),
})<{ layer: keyof Theme['zOrder']; onLayout: () => void }>(
  // The touch rule in the object style: react-native-web draws `box-none` from a style it compiles,
  // and drops it from one a function gives.
  { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'box-none' },
  ({ theme, layer }) => ({ zIndex: theme.zOrder[layer] })
)

const AutocompletePopup = styled('div', {
  name: 'Autocomplete',
  slot: 'popup',
  label: 'AutocompletePopup',
  shouldForwardProp: createShouldForwardProp(['placement', 'borderRadius', 'bg']),
})(
  ({
    theme,
    placement,
    borderRadius,
    bg,
  }: {
    theme: StyleTheme
    placement: Placement | null
    borderRadius?: keyof Theme['radii']
    bg?: keyof Theme['background']
  }) => ({
    position: 'absolute' as const,
    // Hidden until it is measured and placed.
    ...(placement === null
      ? { opacity: 0 }
      : { top: placement.top, left: placement.left, minWidth: placement.width }),
    // The web's 16rem.
    maxHeight: 256,
    // It draws the shadow, so it does not cut off its list: iOS draws no shadow outside a view that
    // clips. The list cuts itself off to the same corners.
    borderRadius: getSurfaceRadius(theme, borderRadius),
    backgroundColor: theme.background[bg ?? 'modal'],
    ...nativeShadow(theme, 8),
  })
)

// The list, cut off to the corners of the popup around it.
const AutocompleteListbox = styled(ScrollView, {
  name: 'Autocomplete',
  slot: 'listbox',
  label: 'AutocompleteListbox',
  shouldForwardProp: createShouldForwardProp(['borderRadius']),
})(({ theme, borderRadius }: { theme: StyleTheme; borderRadius?: keyof Theme['radii'] }) => ({
  flexGrow: 0,
  overflow: 'hidden' as const,
  borderRadius: getSurfaceRadius(theme, borderRadius),
}))

const AutocompleteGroup = styled('div', {
  name: 'Autocomplete',
  slot: 'group',
  label: 'AutocompleteGroup',
})({})

const AutocompleteGroupLabel = styled('span', {
  name: 'Autocomplete',
  slot: 'groupLabel',
  label: 'AutocompleteGroupLabel',
})(({ theme }: { theme: StyleTheme }) => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  fontSize: theme.fontSizes[1],
  fontWeight: theme.fontWeights.semiBold,
  color: theme.text.secondary,
}))

const AutocompleteGroupItems = styled('div', {
  name: 'Autocomplete',
  slot: 'groupItems',
  label: 'AutocompleteGroupItems',
})({})

const AutocompleteOption = styled('button', {
  name: 'Autocomplete',
  slot: 'option',
  label: 'AutocompleteOption',
  shouldForwardProp: createShouldForwardProp(['isSelected']),
})(({ theme }: { theme: StyleTheme }) => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  // The web's highlight under the pointer, while a finger holds it.
  ...at(pressState('pressed'), { backgroundColor: theme.background.secondary }),
}))

// The text of an option: bold when chosen. A phone's text does not inherit the list's.
const AutocompleteOptionText = styled('span', {
  label: 'AutocompleteOptionText',
  shouldForwardProp: createShouldForwardProp(['isSelected']),
})(({ theme, isSelected }: { theme: StyleTheme; isSelected: boolean }) => ({
  fontSize: theme.fontSizes[1],
  color: theme.text.initial,
  ...(isSelected ? { fontWeight: theme.fontWeights.semiBold } : {}),
}))

const AutocompleteStatus = styled('span', {
  name: 'Autocomplete',
  slot: 'status',
  label: 'AutocompleteStatus',
})(({ theme }: { theme: StyleTheme }) => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  fontSize: theme.fontSizes[1],
  color: theme.text.secondary,
}))

/**
 * @description A field whose text finds an option in a list, drawn over the screens under the field
 * through the app's `PortalHost`. Typing narrows the list, a press chooses; `multiple` shows the choice
 * as `Chip`s, and `shouldAllowFreeText` takes what is typed as a value. In a `FormControl` its
 * `FormLabel` names it, and its size, color, error and disabled state apply.
 */
export function Autocomplete<T = string, Multiple extends boolean | undefined = false>({
  options,
  value,
  defaultValue,
  onChange,
  inputValue,
  onInputChange,
  multiple,
  shouldAllowFreeText,
  getOptionLabel = autocompleteOptionLabel,
  isOptionEqualToValue = isAutocompleteOptionEqual,
  filterOptions,
  groupBy,
  renderOption,
  isLoading = false,
  loadingText,
  noOptionsText,
  clearLabel,
  openLabel,
  closeLabel,
  getRemoveLabel,
  placeholder,
  variant,
  size,
  color: colorProp,
  textColor,
  borderRadius,
  bg,
  disabled,
  error,
  required,
  fullWidth,
  id,
  layer,
  className,
  style,
  slotProps,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  // A phone has no form to send to, and no `aria-describedby`: accepted and not used.
  name: _name,
  'aria-describedby': _ariaDescribedby,
  ...rest
}: Readonly<AutocompleteProps<T, Multiple>>) {
  // The `data-*` and `aria-*` attributes go to the field, the one the user types in; the style props,
  // `style` and `className` to the frame.
  const [attributes, spaceProps] = splitAttributes(rest)
  const theme = useTheme()
  const indicatorSlop = touchSlop(TOUCH_TARGET, lengthInPoints(theme.icon.lg))
  const dp = useDefaultProps('Autocomplete')
  const fc = useFormControl({
    id,
    error,
    disabled,
    required,
    size: size ?? dp.size,
    fullWidth,
    color: colorProp ?? dp.color,
    textColor: textColor ?? dp.textColor,
  })
  const color = fc.color ?? themeDefault(theme, 'color', 'primary')
  const settings = resolveAutocomplete(
    {
      variant,
      shouldAllowFreeText,
      layer,
      borderRadius,
      bg,
      clearLabel,
      openLabel,
      closeLabel,
      loadingText,
      noOptionsText,
    },
    dp,
    theme
  )
  const baseId = useId()

  const [own, setOwn] = useState<AutocompleteValue<T, Multiple>>(
    () => defaultValue ?? autocompleteEmptyValue<T, Multiple>(multiple)
  )
  const [typed, setTyped] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [highlight, setHighlight] = useState(-1)
  const [focused, setFocused] = useState(false)
  const state = createAutocomplete<T, Multiple, SyntheticEvent>(
    {
      options,
      multiple,
      inputValue,
      onChange,
      onInputChange,
      getOptionLabel,
      isOptionEqualToValue,
      filterOptions:
        filterOptions ?? ((list, query) => filterAutocompleteOptions(list, query, getOptionLabel)),
      shouldAllowFreeText: settings.shouldAllowFreeText,
      disabled: fc.disabled,
    },
    {
      value: value === undefined ? own : value,
      setValue: setOwn,
      typed,
      setTyped,
      isOpen,
      setIsOpen,
      highlight,
      setHighlight,
    }
  )
  const { filtered } = state
  const hasStatus = autocompleteHasStatus(filtered.length, isLoading, settings.noOptionsText)
  const isShown = state.isOpen && !fc.disabled && (filtered.length > 0 || hasStatus)
  const isRequired = fc.required && state.selected.length === 0
  const tone = fc.textColor ? theme.text[fc.textColor] : theme.palette[color].main

  // The field and the host's layer, each measured in the window: the list goes under the field.
  const [frame, setFrame] = useState<Measurable | null>(null)
  const [layerNode, setLayerNode] = useState<Measurable | null>(null)
  const [placement, setPlacement] = useState<Placement | null>(null)
  // Kept, so a render does not hand the views over again.
  const frameRef = useCallback(
    (node: HTMLDivElement | null) => setFrame(node as unknown as Measurable | null),
    []
  )
  const layerRef = useCallback(
    (node: HTMLDivElement | null) => setLayerNode(node as unknown as Measurable | null),
    []
  )
  const measure = useCallback(() => {
    if (!frame || !layerNode) return
    layerNode.measureInWindow((x, y) =>
      frame.measureInWindow((fx, fy, width, height) =>
        setPlacement({ top: fy - y + height, left: fx - x, width })
      )
    )
  }, [frame, layerNode])
  useEffect(() => {
    if (isShown) measure()
  }, [isShown, measure])

  const row = (option: T, index: number) => {
    const isSelected = state.isSelected(option)
    return (
      <AutocompleteOption
        {...mergeOverrides(slotProps?.option)}
        key={index}
        id={`${baseId}-option-${index}`}
        role="option"
        aria-selected={isSelected}
        onClick={(event: SyntheticEvent) => state.selectOption(event, option)}
      >
        {renderOption ? (
          renderOption(option, { isSelected, isHighlighted: false })
        ) : (
          <AutocompleteOptionText isSelected={isSelected}>
            {getOptionLabel(option)}
          </AutocompleteOptionText>
        )}
      </AutocompleteOption>
    )
  }

  const rows = () => {
    if (!groupBy) return filtered.map((option, index) => row(option, index))
    return groupAutocompleteOptions(filtered, groupBy).map((group, position) => {
      const groupId = `${baseId}-group-${position}`
      return (
        <AutocompleteGroup {...mergeOverrides(slotProps?.group)} key={groupId}>
          <AutocompleteGroupLabel {...mergeOverrides(slotProps?.groupLabel)} id={groupId}>
            {group.label}
          </AutocompleteGroupLabel>
          <AutocompleteGroupItems
            {...mergeOverrides(slotProps?.groupItems)}
            role="group"
            aria-labelledby={groupId}
          >
            {group.rows.map(({ option, index }) => row(option, index))}
          </AutocompleteGroupItems>
        </AutocompleteGroup>
      )
    })
  }

  return (
    <>
      <AutocompleteRoot
        {...mergeOverrides(slotProps?.root, { style, className })}
        ref={frameRef}
        color={color}
        textColor={fc.textColor}
        borderRadius={settings.borderRadius}
        variant={settings.variant}
        isError={fc.error}
        isDisabled={fc.disabled}
        isFullWidth={fc.fullWidth}
        focused={focused}
        // The field is laid out again as it grows or moves: the list follows.
        onLayout={measure}
        {...spaceProps}
      >
        {multiple === true && state.selected.length > 0 ? (
          <AutocompleteTags {...mergeOverrides(slotProps?.tags)}>
            {state.selected.map((option, index) => {
              const label = getOptionLabel(option)
              return (
                <Chip
                  key={`${label}-${index}`}
                  label={label}
                  size="sm"
                  disabled={fc.disabled}
                  onDelete={
                    getRemoveLabel ? (event) => state.removeOption(event, option) : undefined
                  }
                  deleteLabel={getRemoveLabel?.(label)}
                />
              )
            })}
          </AutocompleteTags>
        ) : null}
        <AutocompleteInput
          {...mergeOverrides(slotProps?.input)}
          {...attributes}
          id={fc.id}
          role="combobox"
          aria-expanded={isShown}
          aria-label={ariaLabel}
          // A phone has no `<label for>`: the field names itself by its FormLabel while it is rendered.
          aria-labelledby={ariaLabelledby ?? fc.labelId}
          aria-invalid={fc.error || undefined}
          aria-required={isRequired || undefined}
          autoComplete="off"
          sizeToken={fc.size}
          tone={tone}
          placeholder={placeholder}
          placeholderTextColor={alpha(tone, 0.5)}
          disabled={fc.disabled}
          value={state.inputValue}
          onChange={(event: SyntheticEvent<HTMLInputElement>) =>
            state.input(event, event.currentTarget.value)
          }
          onKeyPress={(event: KeyPress) => {
            // Of the keys a phone's keyboard reports, Backspace takes the last chip off.
            if (event.nativeEvent.key === 'Backspace')
              state.keyDown(
                Object.assign(event, { key: 'Backspace' }) as SyntheticEvent & AutocompleteKeyEvent
              )
          }}
          onSubmitEditing={(event: SyntheticEvent) =>
            state.submit(
              Object.assign(event, { key: 'Enter' }) as SyntheticEvent & AutocompleteKeyEvent
            )
          }
          onFocus={() => {
            setFocused(true)
            state.open()
          }}
          onBlur={(event: SyntheticEvent) => {
            setFocused(false)
            state.blur(event)
          }}
        />
        {settings.clearLabel !== undefined && state.hasClearable && !fc.disabled ? (
          <AutocompleteClear
            {...mergeOverrides(slotProps?.clearIndicator)}
            aria-label={settings.clearLabel}
            hitSlop={indicatorSlop}
            onClick={(event: SyntheticEvent) => state.clear(event)}
          >
            <Icon name="close" size={fc.size} color={fc.textColor} />
          </AutocompleteClear>
        ) : null}
        <AutocompletePopupIndicator
          {...mergeOverrides(slotProps?.popupIndicator)}
          {...autocompleteIndicatorLabel(isShown, settings.closeLabel, settings.openLabel)}
          disabled={fc.disabled}
          hitSlop={indicatorSlop}
          onClick={state.toggle}
        >
          <Icon
            name={isShown ? 'expand_less' : 'expand_more'}
            size={fc.size}
            color={fc.textColor}
          />
        </AutocompletePopupIndicator>
      </AutocompleteRoot>
      {isShown && (
        <Portal>
          <AutocompleteLayer
            ref={layerRef}
            layer={settings.layer}
            // The layer is laid out again when the window turns: placed again then.
            onLayout={measure}
          >
            <AutocompletePopup
              {...mergeOverrides(slotProps?.popup)}
              placement={placement}
              borderRadius={settings.borderRadius}
              bg={settings.bg}
            >
              <AutocompleteListbox
                {...mergeOverrides(slotProps?.listbox)}
                borderRadius={settings.borderRadius}
                // A phone has no listbox role: its options are a list.
                role="list"
                aria-multiselectable={multiple === true ? true : undefined}
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledby ?? fc.labelId}
                keyboardShouldPersistTaps="handled"
              >
                {filtered.length > 0 ? (
                  rows()
                ) : (
                  <AutocompleteStatus {...mergeOverrides(slotProps?.status)}>
                    {isLoading ? settings.loadingText : settings.noOptionsText}
                  </AutocompleteStatus>
                )}
              </AutocompleteListbox>
            </AutocompletePopup>
          </AutocompleteLayer>
        </Portal>
      )}
    </>
  )
}
