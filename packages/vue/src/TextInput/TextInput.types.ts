import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'vue'
import type { TextInputOwnProps, TextInputSlot } from '@gild-ui/shared/props/TextInput'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Tag } from '../props'

export type {
  TextInputClasses,
  TextInputColor,
  TextInputOwnerState,
  TextInputSize,
  TextInputSlot,
  TextInputTextColor,
  TextInputThemeConfig,
  TextInputVariant,
} from '@gild-ui/shared/props/TextInput'

/** The attributes of the native element: of an input and of a textarea, without `style`. */
type InputAttributes = Omit<InputHTMLAttributes & TextareaHTMLAttributes, 'style'>

/**
 * The props of `TextInput`: its own props, the components as tags or components, the attributes of
 * the native element in Vue's form, and `modelValue` for `v-model` (`value` still works). `onChange`
 * is the listener of the `change` event, below.
 */
export type TextInputProps = TextInputOwnProps & {
  /** Override components for the Root and Input slots. */
  components?: { Input?: Tag; Root?: Tag }
  /** Custom component for the input element. Takes priority over `components.Input`. Default: `'input'`. */
  inputComponent?: Tag
  /** Extra props spread onto the native element. Explicit top-level props, `data-*` and `aria-*` too, take priority. */
  inputProps?: InputAttributes
  modelValue?: NonNullable<TextInputOwnProps['value']>
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TextInputSlot>
}

/** What a `TextInput` emits: `change` on every edit, as the `onChange` of React fires, and `update:modelValue` for `v-model`. */
export type TextInputEmits = {
  change: (event: Event) => true
  'update:modelValue': (value: string) => true
}
