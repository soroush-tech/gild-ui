import { textColorTokens, textInputColorTokens, textInputSizeTokens } from './storiesOptions'
import { fieldFullWidth, fieldVariant } from './fieldStories'

/** The controls the stories of `TextInput` show, on every platform. */
export const textInputControls: string[] = [
  'variant',
  'color',
  'textColor',
  'disabled',
  'error',
  'readOnly',
  'required',
  'fullWidth',
  'multiline',
  'resize',
  'type',
  'size',
  'inputSize',
  'autoComplete',
  'placeholder',
  'rows',
  'minRows',
  'maxRows',
  'inputProps',
  'p',
  'm',
  'width',
  'minWidth',
  'maxWidth',
]

// Every platform adds its own `inputProps`, then the spacing and the size props.
/** The argTypes of `TextInput`'s stories, on every platform. */
export const textInputArgTypes = {
  variant: fieldVariant,
  color: {
    control: { type: 'select' },
    options: textInputColorTokens,
    description:
      'Border color token. `palette[color].main` on focus · `palette[color].light` when disabled.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  textColor: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Text color of the typed value - resolves against `theme.text`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables the input. Border switches to `palette[color].light`.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  error: {
    control: 'boolean',
    description: 'Marks the field as invalid - border becomes `palette.error.main`.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  readOnly: {
    control: 'boolean',
    description: 'Prevents changing the value while keeping the field interactive.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  required: {
    control: 'boolean',
    description: 'Marks the field as required for form submission.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  fullWidth: fieldFullWidth,
  multiline: {
    control: 'boolean',
    description:
      'Renders a `<textarea>`. Combine with `resize` for auto-growing or `rows` for a fixed height.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  resize: {
    control: 'boolean',
    description: 'Auto-grows the textarea as content increases. Requires `multiline`.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  type: {
    control: { type: 'select' },
    options: ['text', 'email', 'password', 'number', 'tel', 'url', 'search'],
    description: 'HTML input type. Non-text types disable `multiline` and `resize`.',
    table: { category: 'Behavior', defaultValue: { summary: 'text' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: 'Controls padding and font size.',
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  placeholder: {
    control: 'text',
    description: 'Short hint displayed before the user enters a value.',
    table: { category: 'Content' },
  },
  rows: {
    control: 'number',
    description: 'Fixes the textarea height. Also enables multiline when > 1.',
    table: { category: 'Behavior' },
  },
  minRows: {
    control: 'number',
    description: 'Minimum rows for the auto-grow textarea. Requires `resize`.',
    table: { category: 'Behavior' },
  },
  maxRows: {
    control: 'number',
    description: 'Maximum rows before the auto-grow textarea starts scrolling. Requires `resize`.',
    table: { category: 'Behavior' },
  },
  inputSize: {
    control: 'number',
    description:
      'Native HTML `size` attribute - visible width in character widths. Has no effect with `multiline` or `resize`.',
    table: { category: 'Behavior' },
  },
  autoComplete: {
    control: 'text',
    description: 'Hints the browser for autofill. Accepts any valid HTML `autocomplete` value.',
    table: { category: 'Content' },
  },
} as const
