'use client'

import {
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { computeAnchoredPosition, type PlacementRect } from '@gild-ui/shared/dom/anchoredPlacement'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { autocompleteElements } from '@gild-ui/shared/elements/Autocomplete'
import {
  autocompleteHasStatus,
  autocompleteIndicatorLabel,
  autocompleteListAria,
  autocompleteMargin,
  autocompleteOptionLabel,
  autocompleteOrigins,
  autocompleteRootShouldForwardProp,
  filterAutocompleteOptions,
  groupAutocompleteOptions,
  isAutocompleteOptionEqual,
  resolveAutocomplete,
} from '@gild-ui/shared/styles/Autocomplete'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import {
  AnchorLayer,
  BasePortal,
  BasePressable,
  BaseScrollView,
  BaseText,
  BaseTextInput,
  BaseView,
  ColorScope,
  TextScope,
  useFieldFrame,
  keepFocusProps,
  nativeRole,
  scrollIntoView,
  select,
  useAnchoredLayout,
  useTriggerEvents,
  type AnchoredLayoutContext,
} from '../base'
import { Chip } from '../Chip'
import { alpha, useTheme } from '../engine/styleEngine'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import { FormControlContext } from '../FormControl/FormControlContext'
import { useFormControl } from '../FormControl/useFormControl'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { Icon } from '../Icon'
import { mergeOverrides, type SlotOverride } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  autocompleteGroupLabelStyles,
  autocompleteIndicatorStyles,
  autocompleteInputStyles,
  autocompleteListboxStyles,
  autocompleteOptionStyles,
  autocompletePopupStyles,
  autocompleteRootStyles,
  autocompleteStatusStyles,
  autocompleteTagsStyles,
  autocompleteTone,
  type AutocompleteInputStyleProps,
  type AutocompleteOptionStyleProps,
  type AutocompletePlaced,
  type AutocompletePopupStyleProps,
  type AutocompleteRootStyleProps,
} from './Autocomplete.styles'
import { useAutocomplete } from './hooks/useAutocomplete'
import type { AutocompleteProps } from '@gild-ui/react-core/Autocomplete/Autocomplete.types'

// ─── The field ────────────────────────────────────────────────────────────────

// The frame: the visible box around the chips, the field and its controls, which a phone tells of the
// field's focus (`focused`).
const AutocompleteRoot = styled(BaseView, {
  name: 'Autocomplete',
  label: 'Autocomplete',
  shouldForwardProp: autocompleteRootShouldForwardProp,
  systemProps: systemParsers(autocompleteElements.root.systemProps),
})<AutocompleteRootStyleProps & { focused?: boolean }>(...autocompleteRootStyles)

const AutocompleteTags = styled(BaseView, {
  name: 'Autocomplete',
  slot: 'tags',
  label: 'AutocompleteTags',
})(autocompleteTagsStyles)

// The field the text is typed in: an `input` on the web, the platform's text input on a phone. Its size
// token and colours drive its styles and are not passed on.
const AutocompleteInput = styled(BaseTextInput, {
  name: 'Autocomplete',
  slot: 'input',
  label: 'AutocompleteInput',
  shouldForwardProp: createShouldForwardProp(['sizeToken', 'color', 'textColor']),
})<AutocompleteInputStyleProps>(autocompleteInputStyles)

const AutocompleteClear = styled(BasePressable, {
  name: 'Autocomplete',
  slot: 'clearIndicator',
  label: 'AutocompleteClearIndicator',
})(...autocompleteIndicatorStyles)

const AutocompletePopupIndicator = styled(BasePressable, {
  name: 'Autocomplete',
  slot: 'popupIndicator',
  label: 'AutocompletePopupIndicator',
})(...autocompleteIndicatorStyles)

// ─── The list ─────────────────────────────────────────────────────────────────

const AutocompletePopup = styled(BaseView, {
  name: 'Autocomplete',
  slot: 'popup',
  label: 'AutocompletePopup',
  shouldForwardProp: createShouldForwardProp(['layer', 'borderRadius', 'bg', 'placed']),
})<AutocompletePopupStyleProps>(...autocompletePopupStyles)

const AutocompleteListbox = styled(BaseScrollView, {
  name: 'Autocomplete',
  slot: 'listbox',
  label: 'AutocompleteListbox',
  shouldForwardProp: createShouldForwardProp(['borderRadius']),
})(autocompleteListboxStyles)

const AutocompleteGroup = styled(BaseView, {
  name: 'Autocomplete',
  slot: 'group',
  label: 'AutocompleteGroup',
})()

const AutocompleteGroupLabel = styled(BaseText, {
  name: 'Autocomplete',
  slot: 'groupLabel',
  label: 'AutocompleteGroupLabel',
})(autocompleteGroupLabelStyles)

const AutocompleteGroupItems = styled(BaseView, {
  name: 'Autocomplete',
  slot: 'groupItems',
  label: 'AutocompleteGroupItems',
})()

const AutocompleteOption = styled(BasePressable, {
  name: 'Autocomplete',
  slot: 'option',
  label: 'AutocompleteOption',
  shouldForwardProp: createShouldForwardProp(['isHighlighted', 'isSelected']),
})<AutocompleteOptionStyleProps>(...autocompleteOptionStyles)

const AutocompleteStatus = styled(BaseText, {
  name: 'Autocomplete',
  slot: 'status',
  label: 'AutocompleteStatus',
})(autocompleteStatusStyles)

/** Where the list goes: under the field, along its start edge, flipped for want of room, as wide as the field at the least. */
const placeList = ({ anchorRect, surfaceSize, viewport, isRtl }: AnchoredLayoutContext) => {
  // The field is always there while the list is shown.
  const field = anchorRect as PlacementRect
  const context = { anchorRect: field, surfaceSize, viewport, isRtl }
  const at = computeAnchoredPosition({
    context,
    origins: autocompleteOrigins(context),
    margin: autocompleteMargin,
  })
  return { ...at, minWidth: field.width } satisfies AutocompletePlaced
}

/** One option of the list: the pointer over it highlights it, as the keys do. */
function OptionRow({
  index,
  isSelected,
  isHighlighted,
  highlightedRef,
  onHighlight,
  onChoose,
  slot,
  id,
  children,
}: Readonly<{
  index: number
  isSelected: boolean
  isHighlighted: boolean
  highlightedRef: { current: unknown }
  onHighlight: (index: number) => void
  onChoose: (event: SyntheticEvent) => void
  slot?: SlotOverride
  id: string
  children: ReactNode
}>) {
  const hover = useTriggerEvents({ onHoverStart: () => onHighlight(index) })
  return (
    <AutocompleteOption
      {...mergeOverrides(slot)}
      {...hover}
      ref={isHighlighted ? highlightedRef : undefined}
      // On the web a box made a button to the pointer alone: the focus stays in the field.
      as="div"
      focusable={false}
      id={id}
      role="option"
      aria-selected={isSelected}
      isSelected={isSelected}
      isHighlighted={isHighlighted}
      onClick={onChoose}
    >
      <TextScope fontWeight={isSelected ? 'semiBold' : undefined}>{children}</TextScope>
    </AutocompleteOption>
  )
}

/**
 * A field whose text finds an option in a list: a `role="combobox"` field with a list of options under
 * it, drawn over the page (a `Portal`) and placed against the field, flipped for want of room. Typing
 * narrows the list, a press chooses. On the web ArrowDown and ArrowUp open it and step through the
 * options (`aria-activedescendant`), Home and End go to the ends while it is walked, Enter chooses and
 * Escape closes; a phone's submit takes free text, and its Backspace, as the web's, takes the last chip
 * of an empty multiple field off. `multiple` shows the choice as `Chip`s; `shouldAllowFreeText` takes
 * what is typed as a value. In a `FormControl` its `FormLabel` names it, and its size, color, error and
 * disabled state apply. Its props are `@gild-ui/react`'s.
 */
export function Autocomplete<T = string, Multiple extends boolean | undefined = false>({
  options,
  value,
  defaultValue,
  onChange,
  inputValue: inputValueProp,
  onInputChange,
  multiple,
  shouldAllowFreeText: shouldAllowFreeTextProp,
  getOptionLabel = autocompleteOptionLabel,
  isOptionEqualToValue = isAutocompleteOptionEqual,
  filterOptions,
  groupBy,
  renderOption,
  isLoading = false,
  loadingText: loadingTextProp,
  noOptionsText: noOptionsTextProp,
  clearLabel: clearLabelProp,
  openLabel: openLabelProp,
  closeLabel: closeLabelProp,
  getRemoveLabel,
  placeholder,
  variant: variantProp,
  size: sizeProp,
  color: colorProp,
  textColor: textColorProp,
  borderRadius: borderRadiusProp,
  bg: bgProp,
  disabled: disabledProp,
  error: errorProp,
  required: requiredProp,
  fullWidth: fullWidthProp,
  name,
  id: idProp,
  layer: layerProp,
  className,
  style,
  slotProps,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<AutocompleteProps<T, Multiple>>) {
  // The `data-*` and `aria-*` attributes go to the field, the element with the role; the style props
  // and `style` and `className` go to the frame, the visible box around it.
  const [attributes, spaceProps] = splitAttributes(rest)
  const theme = useTheme()
  // On a phone, the clear and the arrow are a fingertip tall: the press is felt above and below them.
  const indicatorSlop = touchSlop(TOUCH_TARGET, lengthInPoints(theme.icon.lg))
  const dp = useDefaultProps('Autocomplete')
  const field = useContext(FormControlContext)
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    required: requiredProp,
    size: sizeProp ?? dp.size,
    fullWidth: fullWidthProp,
    color: colorProp ?? dp.color,
    textColor: textColorProp ?? dp.textColor,
  })
  const color = fc.color ?? themeDefault(theme, 'color', 'primary')
  // How the field looks and behaves, and its words - the instance's, else the theme's.
  const {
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
  } = resolveAutocomplete(
    {
      variant: variantProp,
      shouldAllowFreeText: shouldAllowFreeTextProp,
      layer: layerProp,
      borderRadius: borderRadiusProp,
      bg: bgProp,
      clearLabel: clearLabelProp,
      openLabel: openLabelProp,
      closeLabel: closeLabelProp,
      loadingText: loadingTextProp,
      noOptionsText: noOptionsTextProp,
    },
    dp,
    theme
  )
  const baseId = useId()
  const listboxId = `${baseId}-listbox`
  const optionId = (index: number) => `${baseId}-option-${index}`

  const state = useAutocomplete<T, Multiple>({
    options,
    multiple,
    value,
    defaultValue,
    onChange,
    inputValue: inputValueProp,
    onInputChange,
    getOptionLabel,
    isOptionEqualToValue,
    filterOptions:
      filterOptions ?? ((list, query) => filterAutocompleteOptions(list, query, getOptionLabel)),
    shouldAllowFreeText,
    disabled: fc.disabled,
  })
  const { filtered, highlight } = state

  const hasStatus = autocompleteHasStatus(filtered.length, isLoading, noOptionsText)
  const isShown = state.isOpen && !fc.disabled && (filtered.length > 0 || hasStatus)
  // Required of the field until something is chosen.
  const isRequired = fc.required && state.selected.length === 0
  const tone = autocompleteTone(theme, { color, textColor: fc.textColor })
  // A phone's frame reports no focus of its own: the field tells it.
  const [focused, setFocused] = useState(false)

  const frameRef = useRef<unknown>(null)
  const inputRef = useRef<unknown>(null)
  const highlightedRef = useRef<unknown>(null)
  // A press of the mouse in the frame, but on the field, keeps the focus in the field.
  const frameFocus = useFieldFrame(inputRef)
  const { placement, surfaceRef, surfaceProps, layerProps } = useAnchoredLayout({
    isOpen: isShown,
    anchor: () => frameRef.current,
    compute: placeList,
  })

  // The highlighted option is kept in view as the keys walk the list.
  useEffect(() => {
    if (isShown && highlight !== -1) scrollIntoView(highlightedRef.current)
  }, [isShown, highlight])

  const renderRow = (option: T, index: number) => {
    const isSelected = state.isSelected(option)
    const isHighlighted = index === highlight
    return (
      <OptionRow
        key={index}
        index={index}
        id={optionId(index)}
        slot={slotProps?.option}
        isSelected={isSelected}
        isHighlighted={isHighlighted}
        highlightedRef={highlightedRef}
        onHighlight={state.setHighlight}
        onChoose={(event) => state.selectOption(event, option)}
      >
        {renderOption
          ? renderOption(option, { isSelected, isHighlighted })
          : getOptionLabel(option)}
      </OptionRow>
    )
  }

  // Grouped: a heading, and the options of the group under it - each counted in the whole list.
  const renderRows = () => {
    if (!groupBy) return filtered.map((option, index) => renderRow(option, index))
    return groupAutocompleteOptions(filtered, groupBy).map((group, position) => {
      const groupId = `${baseId}-group-${position}`
      return (
        <AutocompleteGroup {...mergeOverrides(slotProps?.group)} key={groupId} role="presentation">
          <AutocompleteGroupLabel {...mergeOverrides(slotProps?.groupLabel)} id={groupId}>
            {group.label}
          </AutocompleteGroupLabel>
          <AutocompleteGroupItems
            {...mergeOverrides(slotProps?.groupItems)}
            role="group"
            aria-labelledby={groupId}
          >
            {group.rows.map(({ option, index }) => renderRow(option, index))}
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
        borderRadius={borderRadius}
        variant={variant}
        isError={fc.error}
        isDisabled={fc.disabled}
        isFullWidth={fc.fullWidth}
        isInField={field !== null}
        focused={focused}
        {...frameFocus}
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
          ref={inputRef}
          id={fc.id}
          name={name}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isShown}
          {...autocompleteListAria(isShown, highlight, listboxId, optionId)}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby ?? fc['aria-describedby']}
          aria-invalid={fc.error || undefined}
          aria-required={isRequired || undefined}
          // A phone has no `<label for>` and no `aria-describedby`: its screen reader names the field
          // by its FormLabel's text (and id) and reads its FormHelperText's text as a hint.
          accessibilityLabel={field?.labelText}
          accessibilityHint={field?.helperText}
          accessibilityLabelledBy={fc.labelId}
          autoComplete="off"
          sizeToken={fc.size}
          color={color}
          textColor={fc.textColor}
          placeholder={placeholder}
          placeholderTextColor={alpha(tone, 0.5)}
          disabled={fc.disabled}
          required={isRequired}
          value={state.inputValue}
          onChange={state.handlers.onChange}
          // A phone reports its Backspace and its submit as a key down: one handler for both.
          onKeyDown={state.handlers.onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={(event: SyntheticEvent) => {
            setFocused(false)
            state.handlers.onBlur(event)
          }}
        />
        {clearLabel !== undefined && state.hasClearable && !fc.disabled ? (
          <AutocompleteClear
            {...mergeOverrides(slotProps?.clearIndicator)}
            focusable={false}
            aria-label={clearLabel}
            hitSlop={indicatorSlop}
            onClick={state.clear}
          >
            <ColorScope color={tone}>
              <Icon name="close" size={fc.size} color="inherit" />
            </ColorScope>
          </AutocompleteClear>
        ) : null}
        <AutocompletePopupIndicator
          {...mergeOverrides(slotProps?.popupIndicator)}
          focusable={false}
          {...autocompleteIndicatorLabel(isShown, closeLabel, openLabel)}
          disabled={fc.disabled}
          hitSlop={indicatorSlop}
          onClick={state.toggle}
        >
          <ColorScope color={tone}>
            <Icon name={isShown ? 'expand_less' : 'expand_more'} size={fc.size} color="inherit" />
          </ColorScope>
        </AutocompletePopupIndicator>
      </AutocompleteRoot>
      {isShown && (
        <BasePortal>
          <AnchorLayer {...layerProps}>
            <AutocompletePopup
              {...mergeOverrides(slotProps?.popup)}
              ref={surfaceRef}
              layer={layer}
              borderRadius={borderRadius}
              bg={bg}
              placed={placement}
              {...surfaceProps}
              // A press of the mouse on the list must not take the focus from the field.
              {...keepFocusProps}
            >
              <AutocompleteListbox
                {...mergeOverrides(slotProps?.listbox)}
                borderRadius={borderRadius}
                id={listboxId}
                role={nativeRole('listbox')}
                aria-multiselectable={multiple === true ? true : undefined}
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledby ?? fc.labelId}
                // A press on an option reaches it while a phone's keyboard is up.
                keyboardShouldPersistTaps="handled"
              >
                <TextScope color={theme.text.initial} fontSize={1}>
                  {filtered.length > 0 ? (
                    renderRows()
                  ) : (
                    <AutocompleteStatus
                      {...mergeOverrides(slotProps?.status)}
                      role={select({ web: 'presentation', native: undefined })}
                    >
                      {isLoading ? loadingText : noOptionsText}
                    </AutocompleteStatus>
                  )}
                </TextScope>
              </AutocompleteListbox>
            </AutocompletePopup>
          </AnchorLayer>
        </BasePortal>
      )}
    </>
  )
}
