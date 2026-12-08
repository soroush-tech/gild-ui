import { fabVariantValues } from '@gild-ui/core/catalog/entries'
import { buttonColorTokens, textInputSizeTokens } from './storiesOptions'

/** The controls the stories of `Fab` show, on every platform. */
export const fabControls: string[] = [
  'variant',
  'color',
  'size',
  'isCollapsed',
  'disabled',
  'aria-label',
]

/** The argTypes of `Fab`'s stories, on every platform. */
export const fabArgTypes = {
  variant: {
    control: { type: 'inline-radio' },
    options: fabVariantValues,
    description: 'A circle, or a pill with a label.',
    table: { category: 'Visual', defaultValue: { summary: 'circular' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: 'Resolves to `theme.palette`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: "Its height - and a circle's width - are those of an avatar of it.",
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  isCollapsed: {
    control: 'boolean',
    description: 'Draws an extended fab as its icon alone - a circle - and back.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Off.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  'aria-label': {
    control: 'text',
    description: 'Names a fab with no text - a circular one.',
    table: { category: 'Content' },
  },
} as const
