import { transition } from '@umber-style/motion'
import { get, system, type LayoutProps, type SpaceProps } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { getFocusRing, getInputMinWidth } from './inputStyles'
import type {
  AutocompleteChangeReason,
  AutocompleteInputReason,
  AutocompleteOwnerState,
  AutocompleteOwnProps,
  AutocompleteValue,
  AutocompleteVariant,
} from '../props/Autocomplete'
import type { StyleTheme, Theme } from '../theme/themes'

// ─── The look ─────────────────────────────────────────────────────────────────

/** What the frame's styles read. */
export interface AutocompleteRootStyleProps
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  color: keyof Theme['palette']
  textColor?: keyof Theme['text']
  borderRadius?: keyof Theme['radii']
  variant: AutocompleteVariant
  isError: boolean
  isDisabled: boolean
  isFullWidth: boolean
  isInField: boolean
}

export const autocompleteRootShouldForwardProp = createShouldForwardProp([
  ...props,
  'color',
  'textColor',
  'borderRadius',
  'variant',
  'isError',
  'isDisabled',
  'isFullWidth',
  'isInField',
])

/** The widths the frame takes as style props. */
export const autocompleteWidthStyles = system({ width: true, minWidth: true, maxWidth: true })

/** The frame: the visible box around the chips, the field and its controls. */
export const autocompleteRootStyles = ({
  theme,
  color,
  textColor,
  borderRadius,
  variant,
  isError,
  isDisabled,
  isFullWidth,
  isInField,
}: AutocompleteRootStyleProps & { theme: StyleTheme }) => {
  const hasCorners = variant === 'default' || variant === 'outlined'
  const main = get(theme, `palette.${color}.main`)
  const border = isError ? get(theme, 'palette.error.main') : get(theme, `palette.${color}.light`)
  return {
    display: isFullWidth || isInField ? 'flex' : 'inline-flex',
    ...(isFullWidth && { width: '100%' }),
    ...(isInField && !isFullWidth && { width: 'fit-content' }),
    minWidth: getInputMinWidth(theme),
    flexWrap: 'wrap' as const,
    alignItems: 'center',
    gap: theme.space[1],
    boxSizing: 'border-box' as const,
    ...transition({ property: 'border-color', duration: 150, easing: 'ease' }),
    backgroundColor: get(theme, `background.${themeDefault(theme, 'inputBg', 'terminal')}`),
    color: textColor ? get(theme, `text.${textColor}`) : main,
    ...(hasCorners && borderRadius && { borderRadius: get(theme, `radii.${borderRadius}`) }),
    fontFamily: get(theme, 'fonts.body'),
    lineHeight: get(theme, 'lineHeights.base'),
    borderColor: border,
    '&:focus-within': { borderColor: isError ? get(theme, 'palette.error.main') : main },
    '&:has(:focus-visible)': getFocusRing(theme, color, isError),
    ...(isDisabled && { opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' as const }),
  }
}

/** The chips of a multiple field: they sit in the frame's own padding, so the field's size is the input's. */
export const autocompleteTagsStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'contents',
  '& > *': { marginInlineStart: theme.space[1] },
})

export const autocompleteInputShouldForwardProp = createShouldForwardProp(['sizeToken'])

/** The field the text is typed in, padded by its size. */
export const autocompleteInputStyles = ({
  theme,
  sizeToken,
}: {
  theme: StyleTheme
  sizeToken: keyof Theme['sizes']
}) => {
  const s = theme.sizes[sizeToken]
  return {
    flex: '1 1 6rem',
    minWidth: 0,
    // No width of its own, or its size would widen the field past its least width.
    width: 0,
    border: 'none',
    outline: 'none',
    background: 'transparent',
    color: 'inherit',
    fontFamily: 'inherit',
    lineHeight: 'inherit',
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    '&::placeholder': { color: 'inherit', opacity: 0.5 },
    '&:disabled': { cursor: 'not-allowed' },
  }
}

/** The clear control and the arrow that opens the list: a round button of the icon's size. */
export const autocompleteIndicatorStyles = ({ theme }: { theme: StyleTheme }) => ({
  appearance: 'none' as const,
  display: 'inline-grid',
  placeItems: 'center',
  flexShrink: 0,
  width: theme.icon.lg,
  height: theme.icon.lg,
  margin: 0,
  padding: 0,
  border: 'none',
  borderRadius: '50%',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  opacity: 0.8,
  '&:hover': { opacity: 1 },
})

/** What the list's surface reads. */
export interface AutocompletePopupStyleProps {
  layer: keyof Theme['zOrder']
  borderRadius?: keyof Theme['radii']
  bg?: keyof Theme['background']
}

export const autocompletePopupShouldForwardProp = createShouldForwardProp([
  'layer',
  'borderRadius',
  'bg',
])

/**
 * The surface of the list, fixed in the window and placed by `left` in its pixels: `left` is the value
 * a right-to-left plugin must leave as it is (the engine's `keep(0)` of each platform), or it would add
 * a `right` beside it.
 */
export const autocompletePopupStyles =
  <Left>(left: Left) =>
  ({ theme, layer, borderRadius, bg }: AutocompletePopupStyleProps & { theme: StyleTheme }) => ({
    position: 'fixed' as const,
    top: 0,
    left,
    // Shown by the placement, as it is placed.
    visibility: 'hidden' as const,
    zIndex: theme.zOrder[layer],
    boxSizing: 'border-box' as const,
    maxHeight: '16rem',
    overflowY: 'auto' as const,
    borderRadius: getSurfaceRadius(theme, borderRadius),
    boxShadow: theme.shadows[8],
    backgroundColor: get(theme, `background.${bg ?? 'modal'}`),
    color: get(theme, 'text.initial'),
    fontFamily: get(theme, 'fonts.body'),
    fontSize: theme.fontSizes[1],
  })

/** A list with no marks of its own: the listbox, a group and the options of a group. */
export const autocompleteListStyles = { margin: 0, padding: 0, listStyle: 'none' } as const

/** The heading of a group. */
export const autocompleteGroupLabelStyles = ({ theme }: { theme: StyleTheme }) => ({
  padding: `${theme.space[1]} ${theme.space[2]}`,
  fontWeight: get(theme, 'fontWeights.semiBold'),
  color: get(theme, 'text.secondary'),
})

export const autocompleteOptionShouldForwardProp = createShouldForwardProp([
  'isHighlighted',
  'isSelected',
])

/** An option: bold when chosen, shaded while highlighted. */
export const autocompleteOptionStyles = ({
  theme,
  isHighlighted,
  isSelected,
}: {
  theme: StyleTheme
  isHighlighted: boolean
  isSelected: boolean
}) => ({
  margin: 0,
  padding: `${theme.space[1]} ${theme.space[2]}`,
  cursor: 'pointer',
  ...(isSelected && { fontWeight: get(theme, 'fontWeights.semiBold') }),
  ...(isHighlighted && { backgroundColor: get(theme, 'background.secondary') }),
})

/** The row that says the list is loading, or that nothing matches. */
export const autocompleteStatusStyles = ({ theme }: { theme: StyleTheme }) => ({
  margin: 0,
  padding: `${theme.space[1]} ${theme.space[2]}`,
  listStyle: 'none',
  color: get(theme, 'text.secondary'),
})

// ─── The settings ─────────────────────────────────────────────────────────────

/** How the field looks and behaves, and its words - the instance's, else the theme's. */
export interface ResolvedAutocomplete {
  variant: AutocompleteVariant
  shouldAllowFreeText: boolean
  layer: keyof Theme['zOrder']
  borderRadius: keyof Theme['radii'] | undefined
  bg: keyof Theme['background'] | undefined
  clearLabel: string | undefined
  openLabel: string | undefined
  closeLabel: string | undefined
  loadingText: string | undefined
  noOptionsText: string | undefined
}

type SettingKey =
  | 'variant'
  | 'shouldAllowFreeText'
  | 'layer'
  | 'borderRadius'
  | 'bg'
  | 'clearLabel'
  | 'openLabel'
  | 'closeLabel'
  | 'loadingText'
  | 'noOptionsText'

/**
 * The settings of a field: each the one given, else `theme.components.Autocomplete.defaultProps`'s,
 * else the theme's default (`inputVariant`), else the built-in one. No built-in English.
 */
export const resolveAutocomplete = (
  given: Pick<AutocompleteOwnProps<unknown, boolean>, SettingKey>,
  defaults: AutocompleteOwnerState,
  theme: object
): ResolvedAutocomplete => ({
  variant: given.variant ?? defaults.variant ?? themeDefault(theme, 'inputVariant', 'default'),
  shouldAllowFreeText: given.shouldAllowFreeText ?? defaults.shouldAllowFreeText ?? false,
  layer: given.layer ?? defaults.layer ?? 'modal',
  borderRadius: given.borderRadius ?? defaults.borderRadius,
  bg: given.bg ?? defaults.bg,
  clearLabel: given.clearLabel ?? defaults.clearLabel,
  openLabel: given.openLabel ?? defaults.openLabel,
  closeLabel: given.closeLabel ?? defaults.closeLabel,
  loadingText: given.loadingText ?? defaults.loadingText,
  noOptionsText: given.noOptionsText ?? defaults.noOptionsText,
})

// ─── Options, labels and groups ───────────────────────────────────────────────

/** What an option says by default: a string as it is, else its `label`, else its text. */
export const autocompleteOptionLabel = (option: unknown) => {
  if (typeof option === 'string') return option
  return String((option as { label?: unknown }).label ?? option)
}

/** Whether an option is a chosen value, by default. */
export const isAutocompleteOptionEqual = (option: unknown, value: unknown) => option === value

/** The options whose label holds what is typed, in any case. */
export const filterAutocompleteOptions = <T>(
  options: readonly T[],
  { inputValue }: { inputValue: string },
  getOptionLabel: (option: T) => string
) => {
  const wanted = inputValue.toLowerCase()
  return options.filter((option) => getOptionLabel(option).toLowerCase().includes(wanted))
}

/** A group of options: its heading, and its options, each with its place in the whole list. */
export interface AutocompleteGroup<T> {
  label: string
  rows: { option: T; index: number }[]
}

/** Neighbouring options with one label share a group; each keeps its place in the whole list. */
export const groupAutocompleteOptions = <T>(
  options: readonly T[],
  groupBy: (option: T) => string
): AutocompleteGroup<T>[] => {
  const groups: AutocompleteGroup<T>[] = []
  options.forEach((option, index) => {
    const label = groupBy(option)
    const last = groups.at(-1)
    if (last?.label === label) last.rows.push({ option, index })
    else groups.push({ label, rows: [{ option, index }] })
  })
  return groups
}

/** The list shows what there is to choose, a word that there is nothing, or that it is coming. */
export const autocompleteHasStatus = (
  count: number,
  isLoading: boolean,
  noOptionsText: string | undefined
) => count === 0 && (isLoading || noOptionsText !== undefined)

/** The arrow is named for what it does next, and hidden from assistive technology when it has no name. */
export const autocompleteIndicatorLabel = (
  isShown: boolean,
  closeLabel?: string,
  openLabel?: string
) => {
  const label = isShown ? closeLabel : openLabel
  return { 'aria-label': label, 'aria-hidden': label === undefined }
}

/** What the field says of the list it controls, while it is shown. */
export const autocompleteListAria = (
  isShown: boolean,
  highlight: number,
  listboxId: string,
  optionId: (index: number) => string
) => ({
  'aria-controls': isShown ? listboxId : undefined,
  'aria-activedescendant': isShown && highlight !== -1 ? optionId(highlight) : undefined,
})

/** The origins of the list: under the field, along its start edge. */
export const autocompleteOrigins = ({ isRtl }: { isRtl: boolean }) => {
  const edge = isRtl ? 'right' : 'left'
  return {
    anchorOrigin: { vertical: 'bottom', horizontal: edge } as const,
    transformOrigin: { vertical: 'top', horizontal: edge } as const,
  }
}

/** The least room between the list and the window's edge, in pixels. */
export const autocompleteMargin = 8

// ─── The state ────────────────────────────────────────────────────────────────

/** Round the ends: past the last option is the first, and the other way. */
export const stepAutocompleteHighlight = (highlight: number, step: 1 | -1, length: number) => {
  if (highlight !== -1) return (highlight + step + length) % length
  return step === 1 ? 0 : length - 1
}

/** The value as a list: the chosen options. */
export const autocompleteSelected = <T>(value: T | T[] | null, isMultiple: boolean): T[] => {
  if (isMultiple) return value as T[]
  return value === null ? [] : [value as T]
}

/** The value when nothing is chosen: an empty list for `multiple`, else `null`. */
export const autocompleteEmptyValue = <T, Multiple extends boolean | undefined>(
  multiple: Multiple | undefined
) => (multiple === true ? [] : null) as AutocompleteValue<T, Multiple>

/** Where a field keeps its state: each platform's own (React's state, Vue's refs). */
export interface AutocompleteStore<T, Multiple extends boolean | undefined> {
  /** The value: its owner's, else the field's own. */
  value: AutocompleteValue<T, Multiple>
  /** Keeps a new value as the field's own (its owner's, when controlled, stays). */
  setValue: (value: AutocompleteValue<T, Multiple>) => void
  /** What was typed - `null` while the field shows the chosen option's label instead. */
  typed: string | null
  setTyped: (text: string | null) => void
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  highlight: number
  setHighlight: (index: number) => void
}

/** What a field's state is made from: its options and how they are read, and its listeners. */
export interface AutocompleteParams<T, Multiple extends boolean | undefined, Event> {
  options: readonly T[]
  multiple?: Multiple
  /** The text of the field, its owner's - else the typed text, or the chosen label. */
  inputValue?: string
  onChange?: (
    event: Event,
    value: AutocompleteValue<T, Multiple>,
    reason: AutocompleteChangeReason
  ) => void
  onInputChange?: (event: Event, value: string, reason: AutocompleteInputReason) => void
  getOptionLabel: (option: T) => string
  isOptionEqualToValue: (option: T, value: T) => boolean
  /** The options that match what is typed. Called only while something is typed. */
  filterOptions: (options: readonly T[], state: { inputValue: string }) => readonly T[]
  shouldAllowFreeText: boolean
  disabled: boolean
}

/** A key pressed in the field: its name, and the way to stop what it does there. */
export interface AutocompleteKeyEvent {
  key: string
  preventDefault: () => void
}

/**
 * The state of an autocomplete, every platform's: its value (single or several, its own or its
 * owner's), the text in the field, whether the list is open, which option is highlighted, and what
 * moves them. The text shows the chosen option's label until something is typed; typing opens the
 * list and narrows it; choosing, clearing and leaving the field put the text back. ArrowDown and
 * ArrowUp open the list and step through it, round the ends; Home and End go to the ends while it is
 * walked; Enter chooses, or takes free text; Escape closes; Backspace in an empty multiple field
 * takes the last chip off.
 */
export function createAutocomplete<T, Multiple extends boolean | undefined, Event>(
  {
    options,
    multiple,
    inputValue: inputValueProp,
    onChange,
    onInputChange,
    getOptionLabel,
    isOptionEqualToValue,
    filterOptions,
    shouldAllowFreeText,
    disabled,
  }: Readonly<AutocompleteParams<T, Multiple, Event>>,
  store: AutocompleteStore<T, Multiple>
) {
  const isMultiple = multiple === true
  const selected = autocompleteSelected<T>(store.value as T | T[] | null, isMultiple)
  const { typed, isOpen, highlight } = store

  const chosenLabel = !isMultiple && selected.length > 0 ? getOptionLabel(selected[0]) : ''
  const inputValue = inputValueProp ?? typed ?? chosenLabel
  // Nothing typed - or only the label of what is chosen - is no narrowing: the whole list shows.
  const filtered = inputValue === chosenLabel ? options : filterOptions(options, { inputValue })

  const isSelected = (option: T) => selected.some((entry) => isOptionEqualToValue(option, entry))

  // `text` is what was typed - `null` to show the chosen option again; `shown` is what the field says.
  const setText = (
    event: Event,
    text: string | null,
    shown: string,
    reason: AutocompleteInputReason
  ) => {
    store.setTyped(text)
    onInputChange?.(event, shown, reason)
  }

  const commit = (event: Event, next: T[], reason: AutocompleteChangeReason) => {
    const out = (isMultiple ? next : (next[0] ?? null)) as AutocompleteValue<T, Multiple>
    store.setValue(out)
    onChange?.(event, out, reason)
  }

  const open = () => {
    if (!disabled) store.setIsOpen(true)
  }
  const close = () => {
    store.setIsOpen(false)
    store.setHighlight(-1)
  }

  const selectOption = (event: Event, option: T) => {
    if (isMultiple) {
      const isChosen = isSelected(option)
      commit(
        event,
        isChosen
          ? selected.filter((entry) => !isOptionEqualToValue(option, entry))
          : [...selected, option],
        isChosen ? 'removeOption' : 'selectOption'
      )
      setText(event, null, '', 'reset')
      store.setHighlight(-1)
      return
    }
    commit(event, [option], 'selectOption')
    setText(event, null, getOptionLabel(option), 'reset')
    close()
  }

  const removeOption = (event: Event, option: T) => {
    commit(
      event,
      selected.filter((entry) => !isOptionEqualToValue(option, entry)),
      'removeOption'
    )
  }

  const clear = (event: Event) => {
    commit(event, [], 'clear')
    setText(event, '', '', 'clear')
    close()
  }

  // A typed text that is no option, taken as the value: a string, where the options are not.
  const createOption = (event: Event, text: string) => {
    const created = text as unknown as T
    if (isMultiple) {
      commit(event, [...selected, created], 'createOption')
      setText(event, null, '', 'reset')
    } else {
      commit(event, [created], 'createOption')
      setText(event, null, text, 'reset')
      close()
    }
  }

  /** The text of the field changed: it narrows the list, and opens it. */
  const input = (event: Event, text: string) => {
    setText(event, text, text, 'input')
    store.setHighlight(-1)
    open()
  }

  const handleArrow = (event: Event & AutocompleteKeyEvent) => {
    event.preventDefault()
    if (!isOpen) {
      open()
      return
    }
    store.setHighlight(
      stepAutocompleteHighlight(highlight, event.key === 'ArrowDown' ? 1 : -1, filtered.length)
    )
  }

  // Only while the keys are walking the list: otherwise they are the caret's.
  const handleEdge = (event: Event & AutocompleteKeyEvent) => {
    if (!isOpen || highlight === -1) return
    event.preventDefault()
    store.setHighlight(event.key === 'Home' ? 0 : filtered.length - 1)
  }

  /** Enter, or the phone's submit: chooses the highlighted option, or takes the typed text. */
  const submit = (event: Event & AutocompleteKeyEvent) => {
    if (isOpen && highlight !== -1) {
      event.preventDefault()
      selectOption(event, filtered[highlight])
    } else if (shouldAllowFreeText && typed) {
      event.preventDefault()
      createOption(event, typed)
    }
  }

  const handleEscape = (event: Event & AutocompleteKeyEvent) => {
    if (!isOpen) return
    event.preventDefault()
    close()
  }

  const handleBackspace = (event: Event & AutocompleteKeyEvent) => {
    if (isMultiple && inputValue === '' && selected.length > 0) {
      removeOption(event, selected.at(-1) as T)
    }
  }

  // A Map, not an object: a key's name is never looked up on Object.prototype.
  const keyHandlers = new Map<string, (event: Event & AutocompleteKeyEvent) => void>([
    ['ArrowDown', handleArrow],
    ['ArrowUp', handleArrow],
    ['Home', handleEdge],
    ['End', handleEdge],
    ['Enter', submit],
    ['Escape', handleEscape],
    ['Backspace', handleBackspace],
  ])
  /** A key pressed in the field. */
  const keyDown = (event: Event & AutocompleteKeyEvent) => keyHandlers.get(event.key)?.(event)

  /** The field is left: the list closes, and what was typed and not chosen is put back - or, free, kept as the value. */
  const blur = (event: Event) => {
    close()
    if (typed === null) return
    if (shouldAllowFreeText && typed !== '' && typed !== chosenLabel) createOption(event, typed)
    else setText(event, null, chosenLabel, 'reset')
  }

  const toggle = () => {
    if (isOpen) close()
    else open()
  }

  return {
    selected,
    inputValue,
    isOpen,
    highlight,
    filtered,
    hasClearable: selected.length > 0 || inputValue !== '',
    isSelected,
    setHighlight: store.setHighlight,
    open,
    close,
    toggle,
    selectOption,
    removeOption,
    clear,
    input,
    keyDown,
    submit,
    blur,
  }
}

/** The state `createAutocomplete` gives. */
export type AutocompleteState<T, Multiple extends boolean | undefined, Event> = ReturnType<
  typeof createAutocomplete<T, Multiple, Event>
>
