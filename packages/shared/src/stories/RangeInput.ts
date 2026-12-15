import { m, p, width, height, minWidth, maxWidth } from './storiesArgs'
import {
  buttonColorTokens,
  rangeInputOrientationTokens,
  rangeInputTrackTokens,
  rangeInputValueLabelTokens,
  textInputSizeTokens,
} from './storiesOptions'

/** The controls the stories of `RangeInput` show, on every platform. */
export const rangeInputControls: string[] = [
  'defaultValue',
  'min',
  'max',
  'step',
  'shiftStep',
  'marks',
  'orientation',
  'track',
  'valueLabel',
  'shouldSwapThumbs',
  'size',
  'color',
  'error',
  'disabled',
  'name',
  'aria-label',
  'p',
  'm',
  'width',
  'height',
  'minWidth',
  'maxWidth',
]

/** The argTypes of `RangeInput`'s stories, on every platform. */
export const rangeInputArgTypes = {
  defaultValue: {
    control: 'object',
    description:
      'The value at first, when uncontrolled - a number, or an array for a range. Changing it starts the story over.',
    table: { category: 'Content', defaultValue: { summary: 'min' } },
  },
  min: {
    control: 'number',
    description: 'The least value.',
    table: { category: 'Behavior', defaultValue: { summary: '0' } },
  },
  max: {
    control: 'number',
    description: 'The greatest value.',
    table: { category: 'Behavior', defaultValue: { summary: '100' } },
  },
  step: {
    control: 'number',
    description: 'The step - empty limits the value to `marks`.',
    table: { category: 'Behavior', defaultValue: { summary: '1' } },
  },
  shiftStep: {
    control: 'number',
    description: 'The step of PageUp, PageDown and Shift with an arrow.',
    table: { category: 'Behavior', defaultValue: { summary: '10' } },
  },
  marks: {
    control: 'boolean',
    description: 'Marks every step. Marks with labels are given as an array - see CustomMarks.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  orientation: {
    control: { type: 'inline-radio' },
    options: rangeInputOrientationTokens,
    description: 'Horizontal, or standing up.',
    table: { category: 'Layout', defaultValue: { summary: 'horizontal' } },
  },
  track: {
    control: { type: 'select' },
    options: [...rangeInputTrackTokens, false],
    description: "The line between the thumbs - 'inverted' fills the rest, false draws none.",
    table: { category: 'Visual', defaultValue: { summary: 'normal' } },
  },
  valueLabel: {
    control: { type: 'inline-radio' },
    options: rangeInputValueLabelTokens,
    description: 'When a thumb shows its value: never, while hovered or focused, or always.',
    table: { category: 'Visual', defaultValue: { summary: 'off' } },
  },
  shouldSwapThumbs: {
    control: 'boolean',
    description: 'A thumb passes its neighbour. Without it, it stops there.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: "The thumb's size and the rail's thickness - resolves against `theme.icon`.",
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: "The track's and the thumbs' color - resolves to `theme.palette`.",
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  error: {
    control: 'boolean',
    description: 'The track and thumbs take the error color.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Dimmed, the inputs off and the pointer doing nothing.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  name: {
    control: 'text',
    description: 'What a form submits each thumb as.',
    table: { category: 'Behavior' },
  },
  'aria-label': {
    control: 'text',
    description: 'Names the thumb - or its FormLabel does, in a FormControl.',
    table: { category: 'Content' },
  },
  p,
  m,
  width,
  height,
  minWidth,
  maxWidth,
} as const
