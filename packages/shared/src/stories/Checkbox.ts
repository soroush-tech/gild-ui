import { checkboxColorTokens, checkboxSizeTokens } from './storiesOptions'

/** The controls the stories of `Checkbox` show, on every platform. */
export const checkboxControls: string[] = [
  'checked',
  'disabled',
  'indeterminate',
  'color',
  'size',
  'fullWidth',
  'children',
  'm',
]

// Every platform adds its own `children`, then `m`.
/** The argTypes of `Checkbox`'s stories, on every platform. */
export const checkboxArgTypes = {
  checked: {
    control: 'boolean',
    description: 'Controlled checked state.',
    table: { category: 'State' },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables the checkbox.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  indeterminate: {
    control: 'boolean',
    description: 'Shows the indeterminate (dash) state. Takes priority over `checked`.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: checkboxColorTokens,
    description:
      'Stroke/fill color. `"default"` resolves to `theme.text.secondary`; others to `theme.palette[color].main`.',
    table: { category: 'Visual', defaultValue: { summary: 'default' } },
  },
  size: {
    control: { type: 'inline-radio' },
    options: checkboxSizeTokens,
    description: 'Icon size.',
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  fullWidth: {
    control: 'boolean',
    description: 'Stretches the root to `width: 100%`.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
} as const
