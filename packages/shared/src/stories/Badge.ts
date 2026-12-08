import { badgeOverlapValues, badgeVariantValues } from '@gild-ui/core/catalog/entries'
import { m } from './storiesArgs'
import { buttonColorTokens } from './storiesOptions'

/** The controls the stories of `Badge` show, on every platform. */
export const badgeControls: string[] = [
  'badgeContent',
  'max',
  'variant',
  'color',
  'isHidden',
  'shouldShowZero',
  'overlap',
  'badgeLabel',
  'm',
]

/** The argTypes of `Badge`'s stories, on every platform. */
export const badgeArgTypes = {
  badgeContent: {
    control: 'text',
    description: 'The count or the text. A number over `max` shows as `max+`.',
    table: { category: 'Content' },
  },
  max: {
    control: 'number',
    description: 'Above it, a number shows as `max+`.',
    table: { category: 'Content', defaultValue: { summary: '99' } },
  },
  variant: {
    control: { type: 'inline-radio' },
    options: badgeVariantValues,
    description: 'A count, or only a dot.',
    table: { category: 'Visual', defaultValue: { summary: 'standard' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: 'Resolves to `theme.palette`.',
    table: { category: 'Visual', defaultValue: { summary: 'error' } },
  },
  isHidden: {
    control: 'boolean',
    description: 'Draws no badge.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  shouldShowZero: {
    control: 'boolean',
    description: 'Draws a badge for a count of zero.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  overlap: {
    control: { type: 'inline-radio' },
    options: badgeOverlapValues,
    description: "Sits on the box's corner, or on the curve of a circle.",
    table: { category: 'Layout', defaultValue: { summary: 'rectangular' } },
  },
  badgeLabel: {
    control: 'text',
    description: 'What a screen reader hears of the badge, with its child - no built-in English.',
    table: { category: 'Content' },
  },
  m,
} as const
