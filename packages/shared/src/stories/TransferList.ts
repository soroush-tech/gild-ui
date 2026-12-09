import { m, p } from './storiesArgs'
import { buttonColorTokens, textInputSizeTokens } from './storiesOptions'

/** The controls the stories of `TransferList` show, on every platform. */
export const transferListControls: string[] = [
  'defaultValue',
  'leftLabel',
  'rightLabel',
  'shouldShowMoveAll',
  'hasSelectAll',
  'size',
  'color',
  'error',
  'disabled',
  'p',
  'm',
]

/** The argTypes of `TransferList`'s stories, on every platform. */
export const transferListArgTypes = {
  defaultValue: {
    control: 'object',
    description:
      'The values on the right at first, when uncontrolled. Changing it starts the story over.',
    table: { category: 'Content', defaultValue: { summary: '[]' } },
  },
  leftLabel: {
    control: 'text',
    description: "The left list's title, which names it - no built-in English.",
    table: { category: 'Content' },
  },
  rightLabel: {
    control: 'text',
    description: "The right list's title, which names it - no built-in English.",
    table: { category: 'Content' },
  },
  shouldShowMoveAll: {
    control: 'boolean',
    description: 'Adds the buttons that move every enabled item at once.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  hasSelectAll: {
    control: 'boolean',
    description: "A checkbox in each list's header - all, some or none - and the count beside it.",
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: "The checkboxes' and buttons' size - resolves against `theme.sizes`.",
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: "The checkboxes' and buttons' color - resolves to `theme.palette`.",
    table: { category: 'Visual' },
  },
  error: {
    control: 'boolean',
    description: 'The lists take the error color.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Dimmed, every checkbox and button off.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  p,
  m,
} as const
