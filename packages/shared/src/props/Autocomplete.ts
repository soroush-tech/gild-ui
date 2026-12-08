import type { LayoutProps, SpaceProps } from '@soroush.tech/styled-system'
import type {
  InputVariantKey,
  ThemeBackground,
  ThemeColor,
  ThemeRadii,
  ThemeSize,
  ThemeText,
  ThemeZOrder,
} from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

export type AutocompleteVariant = 'default' | 'outlined' | 'text' | 'underline'

/** One value for a single field, a list for `multiple`. */
export type AutocompleteValue<T, Multiple extends boolean | undefined> = Multiple extends true
  ? T[]
  : T | null

/** Why the value changes. */
export type AutocompleteChangeReason = 'selectOption' | 'removeOption' | 'createOption' | 'clear'

/** Why the text changes: it was typed, set to match a choice, or emptied. */
export type AutocompleteInputReason = 'input' | 'reset' | 'clear'

/**
 * Autocomplete's own props: its options and its choice, its words, its look and its field. Each
 * platform adds the change listeners, the row an option draws, `className`, `style`, `slotProps` and
 * the attributes of its field.
 */
export interface AutocompleteOwnProps<T = string, Multiple extends boolean | undefined = false>
  extends SpaceProps, Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth'> {
  /** What can be chosen - strings, or anything `getOptionLabel` can say. */
  options: readonly T[]
  /** The chosen option - `null` for none - or, with `multiple`, the chosen list. Controlled with `onChange`. */
  value?: AutocompleteValue<T, Multiple>
  /** The choice at first, when uncontrolled. */
  defaultValue?: AutocompleteValue<T, Multiple>
  /** The text in the field. Controlled with `onInputChange`. */
  inputValue?: string
  /** Chooses several: each shows as a `Chip`. */
  multiple?: Multiple
  /** Takes a typed text that is no option as the value - a string - on Enter, or on leaving the field. Default: `false`. */
  shouldAllowFreeText?: boolean
  /** What an option says, and what is typed to find it. Default: a string as it is, else its `label`. */
  getOptionLabel?: (option: T) => string
  /** Whether an option is the value. Default: `===`. */
  isOptionEqualToValue?: (option: T, value: T) => boolean
  /** The options that match what is typed. Default: those whose label holds it, in any case. */
  filterOptions?: (options: readonly T[], state: { inputValue: string }) => readonly T[]
  /** The group an option sits in - options of one group are next to one another. */
  groupBy?: (option: T) => string
  /** Shows `loadingText` while there is nothing to list. Default: `false`. */
  isLoading?: boolean
  /** What the list says while it is loading - no built-in English. */
  loadingText?: string
  /** What the list says when nothing matches. Without it, the list stays closed. */
  noOptionsText?: string
  /** Names the clear control - without it, there is none. */
  clearLabel?: string
  /** Names the control that opens the list. */
  openLabel?: string
  /** Names the control that closes the list. */
  closeLabel?: string
  /** Names the control that removes a chip of `multiple`, by its label. Without it, a chip has none. */
  getRemoveLabel?: (label: string) => string
  placeholder?: string
  /** Frame of the field. Default: its `FormControl`'s, else `'default'`. */
  variant?: AutocompleteVariant
  /** Resolves against `theme.sizes`. Default: its `FormControl`'s, else `'md'`. */
  size?: keyof Theme['sizes']
  /** Focus color - resolves to `theme.palette`. Default: its `FormControl`'s, else `'primary'`. */
  color?: keyof Theme['palette']
  /** Text color, resolves against `theme.text`. Default: the focus color. */
  textColor?: keyof Theme['text']
  /** Corner radius of the field - only the `default` and `outlined` frames - and of the list. Resolves against `theme.radii`. The field is square by default; the list takes `theme.defaults.surfaceRadius`. */
  borderRadius?: keyof Theme['radii']
  /** Background of the list, resolves against `theme.background`. Default: `'modal'`. */
  bg?: keyof Theme['background']
  disabled?: boolean
  error?: boolean
  required?: boolean
  fullWidth?: boolean
  name?: string
  id?: string
  /** Stacking layer of the list, from `theme.zOrder`. Default: `'modal'`. */
  layer?: keyof Theme['zOrder']
}

/** The defaults a theme may set for every `Autocomplete` - its labels give it a language. */
export interface AutocompleteOwnerState {
  borderRadius?: keyof ThemeRadii
  bg?: keyof ThemeBackground
  textColor?: keyof ThemeText
  variant?: InputVariantKey
  size?: ThemeSize
  color?: ThemeColor
  shouldAllowFreeText?: boolean
  layer?: keyof ThemeZOrder
  clearLabel?: string
  openLabel?: string
  closeLabel?: string
  loadingText?: string
  noOptionsText?: string
}

/** The slots of Autocomplete a theme can style with `styleOverrides`. */
export type AutocompleteSlot =
  | 'root'
  | 'tags'
  | 'input'
  | 'clearIndicator'
  | 'popupIndicator'
  | 'popup'
  | 'listbox'
  | 'group'
  | 'groupLabel'
  | 'groupItems'
  | 'option'
  | 'status'

/** What `theme.components.Autocomplete` takes. */
export type AutocompleteThemeConfig = ComponentConfig<AutocompleteOwnerState, AutocompleteSlot>
