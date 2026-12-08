'use client'

import {
  Fragment,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type RefObject,
} from 'react'
import { styled } from '../style/styled'
import { keep } from '@umber-style/rtl'
import { mergeOverrides, type SlotProps } from '#overrides'
import type { AutocompleteProps, AutocompleteSlot } from './Autocomplete.types'
import { space } from '@soroush.tech/styled-system'
import { useDefaultProps } from '../theme/hooks/useDefaultProps'
import { useTheme } from '../styleEngine'
import { useFormControl } from '../FormControl'
import { FormControlContext } from '../FormControl/FormControlContext'
import { Chip } from '../Chip'
import { Icon } from '../Icon'
import { Portal } from '../Portal'
import { themeDefault } from '@gild-ui/core/theme'
import { inputVariantStyles } from '@gild-ui/shared/styles/inputVariantStyles'
import { useAnchoredPlacement } from '../utils/useAnchoredPlacement'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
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
  filterAutocompleteOptions,
  groupAutocompleteOptions,
  isAutocompleteOptionEqual,
  resolveAutocomplete,
  type AutocompletePopupStyleProps,
  type AutocompleteRootStyleProps,
} from '@gild-ui/shared/styles/Autocomplete'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { useAutocomplete } from './hooks/useAutocomplete'

// ─── Frame ────────────────────────────────────────────────────────────────────

const AutocompleteRoot = styled('div', {
  name: 'Autocomplete',
  label: 'Autocomplete',
  shouldForwardProp: autocompleteRootShouldForwardProp,
  systemProps: [space, autocompleteWidthStyles],
})<AutocompleteRootStyleProps>(inputVariantStyles, autocompleteRootStyles)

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
})<{ sizeToken: keyof Theme['sizes'] }>(autocompleteInputStyles)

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
})<AutocompletePopupStyleProps>(autocompletePopupStyles(keep(0)))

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
})<{ isHighlighted: boolean; isSelected: boolean }>(autocompleteOptionStyles)

const AutocompleteStatus = styled('li', {
  name: 'Autocomplete',
  slot: 'status',
  label: 'AutocompleteStatus',
})(autocompleteStatusStyles)

// The highlighted option is kept in view as the keys walk the list.
const useScrollHighlightIntoView = (
  isShown: boolean,
  highlight: number,
  optionId: (index: number) => string
) => {
  useEffect(() => {
    if (!isShown || highlight === -1) return
    document.getElementById(optionId(highlight))?.scrollIntoView?.({ block: 'nearest' })
    // The id of an option is its place under one base: it changes only with the highlight.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isShown, highlight])
}

// The chosen options of a multiple field, each a chip - deletable when the field names its delete.
const SelectedTags = <T,>({
  selected,
  getOptionLabel,
  getRemoveLabel,
  onRemove,
  disabled,
  tagsProps,
}: Readonly<{
  selected: readonly T[]
  getOptionLabel: (option: T) => string
  getRemoveLabel?: (label: string) => string
  onRemove: (event: React.SyntheticEvent, option: T) => void
  disabled?: boolean
  tagsProps?: NonNullable<SlotProps<AutocompleteSlot>['tags']>
}>) => (
  <AutocompleteTags {...tagsProps}>
    {selected.map((option, index) => {
      const label = getOptionLabel(option)
      return (
        <Fragment key={`${label}-${index}`}>
          <Chip
            label={label}
            size="sm"
            disabled={disabled}
            onDelete={getRemoveLabel ? (event) => onRemove(event, option) : undefined}
            deleteLabel={getRemoveLabel?.(label)}
          />
        </Fragment>
      )
    })}
  </AutocompleteTags>
)

// A press on the frame - not on the input or a control - puts the cursor in the field.
const focusOnFramePress = (
  event: MouseEvent<HTMLElement>,
  inputRef: RefObject<HTMLInputElement | null>
) => {
  if (event.target !== event.currentTarget) return
  event.preventDefault()
  inputRef.current?.focus()
}

/**
 * @description A field whose text finds an option in a list: a `role="combobox"` input with a
 * listbox below it, `aria-activedescendant` on the highlighted option. ArrowDown and ArrowUp open
 * it and step through the options, Home and End go to the first and the last while it is being
 * walked, Enter chooses, Escape closes. `multiple` shows the choice as `Chip`s, and Backspace in
 * the empty field takes the last off; `shouldAllowFreeText` takes what is typed as a value. In a
 * `FormControl` its `FormLabel` names it, and its size, color, error and disabled state apply.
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
  const dp = useDefaultProps('Autocomplete')
  const isInField = useContext(FormControlContext) !== null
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

  const frameRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // As wide as the field, at the least - before it is placed, declared above the placement so it
  // runs first: in a right-to-left page the list ends at the field's right edge, so its left edge
  // is counted from its width.
  useLayoutEffect(() => {
    if (!isShown) return
    const { width } = (frameRef.current as HTMLDivElement).getBoundingClientRect()
    ;(popupRef.current as HTMLDivElement).style.minWidth = `${width}px`
  })
  useAnchoredPlacement({
    isOpen: isShown,
    anchorRef: frameRef,
    surfaceRef: popupRef,
    getOrigins: autocompleteOrigins,
    margin: autocompleteMargin,
  })

  useScrollHighlightIntoView(isShown, highlight, optionId)

  const renderRow = (option: T, index: number) => {
    const isSelected = state.isSelected(option)
    const isHighlighted = index === highlight
    return (
      <AutocompleteOption
        {...slotProps?.option}
        key={index}
        id={optionId(index)}
        role="option"
        aria-selected={isSelected}
        isSelected={isSelected}
        isHighlighted={isHighlighted}
        onClick={(event) => state.selectOption(event, option)}
        onMouseMove={() => !isHighlighted && state.setHighlight(index)}
      >
        {renderOption
          ? renderOption(option, { isSelected, isHighlighted })
          : getOptionLabel(option)}
      </AutocompleteOption>
    )
  }

  // Grouped: a heading, and the options of the group under it - each counted in the whole list.
  const renderRows = () => {
    if (!groupBy) return filtered.map((option, index) => renderRow(option, index))
    return groupAutocompleteOptions(filtered, groupBy).map((group, position) => {
      const groupId = `${baseId}-group-${position}`
      return (
        <AutocompleteGroup {...slotProps?.group} key={groupId} role="presentation">
          <AutocompleteGroupLabel {...slotProps?.groupLabel} id={groupId}>
            {group.label}
          </AutocompleteGroupLabel>
          <AutocompleteGroupItems {...slotProps?.groupItems} role="group" aria-labelledby={groupId}>
            {group.rows.map(({ option, index }) => renderRow(option, index))}
          </AutocompleteGroupItems>
        </AutocompleteGroup>
      )
    })
  }

  const handleKeyDown = state.handlers.onKeyDown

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
        isInField={isInField}
        onMouseDown={(event) => focusOnFramePress(event, inputRef)}
        {...spaceProps}
      >
        {multiple === true && state.selected.length > 0 ? (
          <SelectedTags
            selected={state.selected}
            getOptionLabel={getOptionLabel}
            getRemoveLabel={getRemoveLabel}
            onRemove={state.removeOption}
            disabled={fc.disabled}
            tagsProps={slotProps?.tags}
          />
        ) : null}
        <AutocompleteInput
          {...slotProps?.input}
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
          autoComplete="off"
          sizeToken={fc.size}
          placeholder={placeholder}
          disabled={fc.disabled}
          required={isRequired}
          value={state.inputValue}
          onChange={state.handlers.onChange}
          onKeyDown={handleKeyDown}
          onBlur={state.handlers.onBlur}
        />
        {clearLabel !== undefined && state.hasClearable && !fc.disabled ? (
          <AutocompleteClear
            {...slotProps?.clearIndicator}
            type="button"
            tabIndex={-1}
            aria-label={clearLabel}
            onClick={state.clear}
          >
            <Icon name="close" size={fc.size} color="inherit" />
          </AutocompleteClear>
        ) : null}
        <AutocompletePopupIndicator
          {...slotProps?.popupIndicator}
          type="button"
          tabIndex={-1}
          {...autocompleteIndicatorLabel(isShown, closeLabel, openLabel)}
          disabled={fc.disabled}
          // A press must not take the focus from the field - or it would close as it leaves.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            state.toggle()
            inputRef.current?.focus()
          }}
        >
          <Icon name={isShown ? 'expand_less' : 'expand_more'} size={fc.size} color="inherit" />
        </AutocompletePopupIndicator>
      </AutocompleteRoot>
      {isShown && (
        <Portal>
          <AutocompletePopup
            {...slotProps?.popup}
            ref={popupRef}
            layer={layer}
            borderRadius={borderRadius}
            bg={bg}
            // A press on the list must not take the focus from the field.
            onMouseDown={(event) => event.preventDefault()}
          >
            <AutocompleteListbox
              {...slotProps?.listbox}
              id={listboxId}
              role="listbox"
              aria-multiselectable={multiple === true ? true : undefined}
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledby}
            >
              {filtered.length > 0 ? (
                renderRows()
              ) : (
                <AutocompleteStatus {...slotProps?.status} role="presentation">
                  {isLoading ? loadingText : noOptionsText}
                </AutocompleteStatus>
              )}
            </AutocompleteListbox>
          </AutocompletePopup>
        </Portal>
      )}
    </>
  )
}
