import { p } from './storiesArgs'
import { textColorTokens, typographyVariantTokens } from './storiesOptions'

/** The controls the stories of `Breadcrumbs` show, on every platform. */
export const breadcrumbsControls: string[] = [
  'separator',
  'maxItems',
  'itemsBeforeCollapse',
  'itemsAfterCollapse',
  'expandLabel',
  'color',
  'typography',
  'aria-label',
  'as',
  'p',
]

/** The argTypes of `Breadcrumbs`' stories, on every platform - each adds its own `separator`. */
export const breadcrumbsArgTypes = {
  maxItems: {
    control: { type: 'number', min: 1 },
    description:
      'Past this many crumbs the trail collapses to its first and last, a button between them.',
    table: { category: 'Behavior', defaultValue: { summary: '8' } },
  },
  itemsBeforeCollapse: {
    control: { type: 'number', min: 0 },
    description: 'Crumbs shown before the button when collapsed.',
    table: { category: 'Behavior', defaultValue: { summary: '1' } },
  },
  itemsAfterCollapse: {
    control: { type: 'number', min: 0 },
    description: 'Crumbs shown after the button when collapsed.',
    table: { category: 'Behavior', defaultValue: { summary: '1' } },
  },
  expandLabel: {
    control: 'text',
    description: 'Names the button that shows the whole trail - no built-in text.',
    table: { category: 'Content' },
  },
  color: {
    control: { type: 'select' },
    options: textColorTokens,
    description: "The trail's and its separators' color - resolves against `theme.text`.",
    table: { category: 'Visual', defaultValue: { summary: 'secondary' } },
  },
  typography: {
    control: { type: 'select' },
    options: typographyVariantTokens,
    description: "The trail's type - resolves against `theme.typography`.",
    table: { category: 'Visual', defaultValue: { summary: 'body1' } },
  },
  'aria-label': {
    control: 'text',
    description: 'Names the navigation landmark - always give one.',
    table: { category: 'Content' },
  },
  as: {
    control: { type: 'select' },
    options: ['nav', 'div'],
    description: 'The root element.',
    table: { category: 'Layout', defaultValue: { summary: 'nav' } },
  },
  p,
} as const
