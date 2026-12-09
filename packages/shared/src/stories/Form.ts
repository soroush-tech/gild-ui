import { formColorTokens, formSizeTokens, textColorTokens } from './storiesOptions'

/** The controls the stories of `Form` show, on every platform. */
export const formControls: string[] = ['size', 'color', 'textColor', 'disabled', 'fullWidth']

/** The argTypes of `Form`'s stories, on every platform. */
export const formArgTypes = {
  size: {
    control: { type: 'select' },
    options: formSizeTokens,
    description: 'Default control size for every field.',
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  color: {
    control: { type: 'select' },
    options: formColorTokens,
    description: 'Default accent color for every field.',
    table: { category: 'Visual' },
  },
  textColor: {
    control: { type: 'select' },
    options: textColorTokens,
    description:
      "Default text color for every field's label/helper/input - resolves against `theme.text`.",
    table: { category: 'Visual' },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables every field.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  fullWidth: {
    control: 'boolean',
    description: 'Stretches every field to fill its container.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
} as const
