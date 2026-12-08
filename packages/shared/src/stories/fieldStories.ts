import { backgroundTokens, textInputSizeTokens, textInputVariantTokens } from './storiesOptions'

// The argTypes the stories of the text and select fields word the same, one copy for all of them.

/** `variant` of TextInput and NativeSelect. */
export const fieldVariant = {
  control: { type: 'select' },
  options: textInputVariantTokens,
  description:
    '`outlined`/`default` - full border box · `underline` - bottom border only · `text` - no border.',
  table: { category: 'Visual', defaultValue: { summary: 'default' } },
} as const

/** `fullWidth` of TextInput and NativeSelect. */
export const fieldFullWidth = {
  control: 'boolean',
  description: 'Stretches the root to fill its container.',
  table: { category: 'Layout', defaultValue: { summary: 'false' } },
} as const

/** `bg` of Select and NativeSelect. */
export const selectBg = {
  control: { type: 'select' },
  options: backgroundTokens,
  description: 'Background color - resolves against `theme.background`.',
  table: { category: 'Visual', defaultValue: { summary: 'terminal' } },
} as const

/** `size` of Select and NativeSelect. */
export const selectSize = {
  control: { type: 'select' },
  options: textInputSizeTokens,
  description: 'Controls padding and font size - resolves against `theme.sizes`.',
  table: { category: 'Layout', defaultValue: { summary: 'md' } },
} as const

/** `disabled` of Select and NativeSelect. */
export const selectDisabled = {
  control: 'boolean',
  description: 'Disables the select.',
  table: { category: 'Behavior', defaultValue: { summary: 'false' } },
} as const

/** `placeholder` of Select and NativeSelect. */
export const selectPlaceholder = {
  control: 'text',
  description: 'Empty-state label shown while nothing is selected.',
  table: { category: 'Content' },
} as const

/** `iconName` of Select and NativeSelect. */
export const selectIconName = {
  control: 'text',
  description: 'Dropdown affordance icon from the Icon registry.',
  table: { category: 'Visual', defaultValue: { summary: 'expand_more' } },
} as const
