import {
  paginationColor,
  paginationVariant,
  paginationShape,
  paginationSize,
  shouldShowFirstButton,
  shouldShowLastButton,
} from './storiesArgs'

/** The controls the stories of `Pagination` show, on every platform. */
export const paginationControls: string[] = [
  'count',
  'defaultPage',
  'siblingCount',
  'boundaryCount',
  'color',
  'variant',
  'shape',
  'size',
  'disabled',
  'shouldShowFirstButton',
  'shouldShowLastButton',
  'shouldHidePrevButton',
  'shouldHideNextButton',
  'aria-label',
]

/** The argTypes of `Pagination`'s stories, on every platform. */
export const paginationArgTypes = {
  'aria-label': {
    control: 'text',
    description: "The navigation landmark's label.",
    table: { category: 'Content', defaultValue: { summary: 'pagination navigation' } },
  },
  count: {
    control: { type: 'number', min: 0 },
    description: 'Total number of pages.',
    table: { category: 'Content' },
  },
  defaultPage: {
    control: { type: 'number', min: 1 },
    description: 'Uncontrolled initial page (1-based).',
    table: { category: 'Behavior', defaultValue: { summary: '1' } },
  },
  siblingCount: {
    control: { type: 'number', min: 0 },
    description: 'Pages always visible either side of the current page.',
    table: { category: 'Behavior', defaultValue: { summary: '1' } },
  },
  boundaryCount: {
    control: { type: 'number', min: 0 },
    description: 'Pages always visible at the start and end.',
    table: { category: 'Behavior', defaultValue: { summary: '1' } },
  },
  color: paginationColor,
  variant: paginationVariant,
  shape: paginationShape,
  size: paginationSize,
  disabled: {
    control: 'boolean',
    description: 'Disables every item.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  shouldShowFirstButton,
  shouldShowLastButton,
  shouldHidePrevButton: {
    control: 'boolean',
    description: 'Hides the previous-page button.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  shouldHideNextButton: {
    control: 'boolean',
    description: 'Hides the next-page button.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
} as const
