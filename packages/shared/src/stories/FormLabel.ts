import { textColorTokens } from './storiesOptions'

/** The controls the stories of `FormLabel` show, on every platform. */
export const formLabelControls: string[] = ['children', 'required', 'color']

// Every platform puts its own `children` first.
/** The argTypes of `FormLabel`'s stories, on every platform. */
export const formLabelArgTypes = {
  required: {
    control: 'boolean',
    description: 'Appends a `*` indicator. Falls back to the FormControl `required` value.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: textColorTokens,
    description:
      'Text color - resolves against `theme.text`. Inherits `textColor` from context when unset.',
    table: { category: 'Visual' },
  },
} as const
