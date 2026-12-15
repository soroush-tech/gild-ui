import { radioColorTokens, radioSizeTokens } from './storiesOptions'

/** The controls the stories of `Radio` show, on every platform. */
export const radioControls: string[] = ['checked', 'disabled', 'color', 'size', 'children', 'm']

// Every platform puts its own `checked` first, and its own `children` then `m` after.
/** The argTypes of `Radio`'s stories, on every platform. */
export const radioArgTypes = {
  disabled: {
    control: 'boolean',
    description: 'Disables the radio.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: radioColorTokens,
    description:
      'Stroke/fill color. `"default"` resolves to `theme.text.secondary`; others to `theme.palette[color].main`.',
    table: { category: 'Visual', defaultValue: { summary: 'default' } },
  },
  size: {
    control: { type: 'inline-radio' },
    options: radioSizeTokens,
    description: 'Icon size.',
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
} as const
