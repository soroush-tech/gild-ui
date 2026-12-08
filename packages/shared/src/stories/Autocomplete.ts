import { autocompleteVariantValues } from '@gild-ui/core/catalog/entries'

/** The controls the stories of `Autocomplete` show, on every platform. */
export const autocompleteControls: string[] = [
  'variant',
  'size',
  'color',
  'multiple',
  'shouldAllowFreeText',
  'isLoading',
  'error',
  'disabled',
  'required',
  'fullWidth',
  'placeholder',
  'layer',
]

/** The argTypes of `Autocomplete`'s stories, on every platform. */
export const autocompleteArgTypes = {
  variant: {
    control: { type: 'select' },
    options: autocompleteVariantValues,
    description: 'Frame of the field.',
    table: { category: 'Visual', defaultValue: { summary: "'default'" } },
  },
  size: {
    control: { type: 'select' },
    options: ['sm', 'md', 'lg'],
    description: 'Resolves against `theme.sizes`.',
    table: { category: 'Visual', defaultValue: { summary: "'md'" } },
  },
  color: {
    control: { type: 'select' },
    options: ['primary', 'secondary', 'success', 'warning', 'error', 'info'],
    description: 'Focus color from `theme.palette`.',
    table: { category: 'Visual', defaultValue: { summary: "'primary'" } },
  },
  multiple: {
    control: 'boolean',
    description: 'Chooses several, each shown as a chip.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  shouldAllowFreeText: {
    control: 'boolean',
    description: 'Takes a typed text that is no option as the value.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  isLoading: {
    control: 'boolean',
    description: 'Shows the loading text while nothing is listed.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  error: { control: 'boolean', table: { category: 'State' } },
  disabled: { control: 'boolean', table: { category: 'State' } },
  required: { control: 'boolean', table: { category: 'State' } },
  fullWidth: { control: 'boolean', table: { category: 'Layout' } },
  placeholder: { control: 'text', table: { category: 'Content' } },
  layer: {
    control: { type: 'select' },
    options: ['appBar', 'drawer', 'modal', 'snackbar', 'tooltip'],
    description: 'Stacking layer of the list from `theme.zOrder`.',
    table: { category: 'Layout', defaultValue: { summary: "'modal'" } },
  },
} as const
