import { chipVariantValues } from '@gild-ui/core/catalog/entries'
import { m } from './storiesArgs'
import { buttonColorTokens, textInputSizeTokens } from './storiesOptions'

/** The controls the stories of `Chip` show, on every platform. */
export const chipControls: string[] = [
  'label',
  'variant',
  'color',
  'size',
  'shape',
  'borderRadius',
  'disabled',
  'deleteLabel',
  'm',
]

/** The argTypes of `Chip`'s stories, on every platform. */
export const chipArgTypes = {
  label: {
    control: 'text',
    description: 'What the chip says.',
    table: { category: 'Content' },
  },
  variant: {
    control: { type: 'inline-radio' },
    options: chipVariantValues,
    description: "Filled, outlined, or only its text - as a Button's.",
    table: { category: 'Visual', defaultValue: { summary: 'contained' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: 'Resolves to `theme.palette`.',
    table: { category: 'Visual', defaultValue: { summary: 'default' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: 'Resolves against `theme.sizes`.',
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  shape: {
    control: { type: 'inline-radio' },
    options: ['square', 'rounded', 'pill'],
    description: 'The corners: square, `theme.radii.md`, or fully round.',
    table: { category: 'Visual', defaultValue: { summary: 'pill' } },
  },
  borderRadius: {
    control: { type: 'select' },
    options: ['sq', 'sm', 'md', 'lg'],
    description: "The radius of a 'rounded' chip, from `theme.radii`.",
    table: { category: 'Visual' },
  },
  disabled: {
    control: 'boolean',
    description: 'Stays as it is, off.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  deleteLabel: {
    control: 'text',
    description: 'Names the delete control - no built-in English.',
    table: { category: 'Content' },
  },
  m,
} as const
