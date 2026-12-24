import type { ReactNode, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type {
  AutocompleteChangeReason,
  AutocompleteInputReason,
  AutocompleteOwnProps,
  AutocompleteSlot,
  AutocompleteValue,
} from '@gild-ui/shared/props/Autocomplete'

export type {
  AutocompleteChangeReason,
  AutocompleteInputReason,
  AutocompleteOwnerState,
  AutocompleteSlot,
  AutocompleteThemeConfig,
  AutocompleteValue,
  AutocompleteVariant,
} from '@gild-ui/shared/props/Autocomplete'

export interface AutocompleteProps<
  T = string,
  Multiple extends boolean | undefined = false,
> extends AutocompleteOwnProps<T, Multiple> {
  /** Fired as the choice changes, with why. */
  onChange?: (
    event: SyntheticEvent,
    value: AutocompleteValue<T, Multiple>,
    reason: AutocompleteChangeReason
  ) => void
  /** Fired as the text changes, with why. */
  onInputChange?: (event: SyntheticEvent, value: string, reason: AutocompleteInputReason) => void
  /** What an option shows in its row, in place of its label. */
  renderOption?: (option: T, state: { isSelected: boolean; isHighlighted: boolean }) => ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<AutocompleteSlot>
  /** On the field, as every `aria-*` attribute: the `role="combobox"` input. It names the list too. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the field, as every `data-*` attribute. `slotProps.root` puts one on the frame. */
  'data-testid'?: string
}
