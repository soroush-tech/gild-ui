import { m, p } from './storiesArgs'
import { buttonColorTokens, ratingPrecisionTokens, textInputSizeTokens } from './storiesOptions'

/** The controls the stories of `Rating` show, on every platform. */
export const ratingControls: string[] = [
  'defaultValue',
  'max',
  'precision',
  'highlightSelectedOnly',
  'emptyLabelText',
  'readOnly',
  'disabled',
  'required',
  'error',
  'size',
  'color',
  'name',
  'aria-label',
  'p',
  'm',
]

/** The argTypes of `Rating`'s stories, on every platform. */
export const ratingArgTypes = {
  defaultValue: {
    control: { type: 'number', min: 0, step: 0.5 },
    description: 'The rating at first, when uncontrolled - changing it starts the story over.',
    table: { category: 'Content', defaultValue: { summary: 'null' } },
  },
  max: {
    control: { type: 'number', min: 1, max: 12 },
    description: 'How many items.',
    table: { category: 'Layout', defaultValue: { summary: '5' } },
  },
  precision: {
    control: { type: 'select' },
    options: ratingPrecisionTokens,
    description: 'The least step - 0.5 for halves. The rating is rounded to it.',
    table: { category: 'Behavior', defaultValue: { summary: '1' } },
  },
  highlightSelectedOnly: {
    control: 'boolean',
    description: 'Only the chosen item is filled, not every one up to it.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  emptyLabelText: {
    control: 'text',
    description: 'Names the "no rating" radio, which clears the rating from the keys.',
    table: { category: 'Content' },
  },
  readOnly: {
    control: 'boolean',
    description: 'A display: role="img", not focusable, taking no pointer.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Draws the radios off: nothing is submitted, the pointer does nothing.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  required: {
    control: 'boolean',
    description: 'Marks the radios required, and the group aria-required.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  error: {
    control: 'boolean',
    description: 'The empty items take the error color, and the group is aria-invalid.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: "The icons' size - resolves against `theme.icon`.",
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: "The filled items' color - resolves to `theme.palette`.",
    table: { category: 'Visual', defaultValue: { summary: 'warning' } },
  },
  name: {
    control: 'text',
    description: "The radios' name - what a form submits the rating as.",
    table: { category: 'Behavior', defaultValue: { summary: 'generated' } },
  },
  'aria-label': {
    control: 'text',
    description: 'Names the group - or its FormLabel does, in a FormControl.',
    table: { category: 'Content' },
  },
  p,
  m,
} as const
