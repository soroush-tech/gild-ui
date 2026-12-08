import { paginationColor, paginationVariant, paginationShape, paginationSize } from './storiesArgs'

/** The controls the stories of `PaginationItem` show, on every platform. */
export const paginationItemControls: string[] = [
  'type',
  'page',
  'isSelected',
  'color',
  'variant',
  'shape',
  'size',
  'disabled',
  'as',
]

/** The argTypes of `PaginationItem`'s stories, on every platform. */
export const paginationItemArgTypes = {
  as: {
    control: { type: 'select' },
    options: ['button', 'a'],
    description: "Overrides the root element - `'a'` for an item that is a link.",
    table: { category: 'Layout', defaultValue: { summary: 'button' } },
  },
  type: {
    control: { type: 'select' },
    options: ['page', 'first', 'previous', 'next', 'last', 'start-ellipsis', 'end-ellipsis'],
    description: 'What the item renders - page number, nav control, or ellipsis.',
    table: { category: 'Content', defaultValue: { summary: 'page' } },
  },
  page: {
    control: { type: 'number', min: 1 },
    description: 'The page number/content for `type="page"`.',
    table: { category: 'Content' },
  },
  isSelected: {
    control: 'boolean',
    description: 'Active styling for the current page - also sets `aria-current="page"`.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  color: paginationColor,
  variant: paginationVariant,
  shape: paginationShape,
  size: paginationSize,
  disabled: {
    control: 'boolean',
    description: 'Disables the item.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
} as const
