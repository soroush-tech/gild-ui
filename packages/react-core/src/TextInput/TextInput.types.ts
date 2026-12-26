import type {
  ChangeEventHandler,
  ElementType,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { TextInputOwnProps, TextInputSlot } from '@gild-ui/shared/props/TextInput'

export type {
  TextInputColor,
  TextInputTextColor,
  TextInputVariant,
  TextInputSize,
  TextInputClasses,
  TextInputOwnerState,
  TextInputSlot,
  TextInputThemeConfig,
} from '@gild-ui/shared/props/TextInput'

export interface TextInputProps extends TextInputOwnProps {
  /** Override components for the Root and Input slots. */
  components?: { Input?: ElementType; Root?: ElementType }
  /** Custom component for the input element. Takes priority over `components.Input`. Default: `'input'`. */
  inputComponent?: ElementType
  /** Extra props spread onto the native element. Explicit top-level props, `data-*` and `aria-*` too, take priority. */
  inputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, 'style'> &
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'style'>
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TextInputSlot>
}
