import { textColorTokens } from './storiesOptions'

/** The controls the stories of `FormHelperText` show, on every platform. */
export const formHelperTextControls: string[] = ['children', 'error', 'color']

// Every platform puts its own `children` first.
/** The argTypes of `FormHelperText`'s stories, on every platform. */
export const formHelperTextArgTypes = {
  error: {
    control: 'boolean',
    description:
      'Renders in the error color and announces via `role="alert"`. Falls back to the FormControl `error` value.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: textColorTokens,
    description:
      'Text color - resolves against `theme.text`. Inherits `textColor` from context when unset; ignored in the error state.',
    table: { category: 'Visual', defaultValue: { summary: 'secondary' } },
  },
} as const
