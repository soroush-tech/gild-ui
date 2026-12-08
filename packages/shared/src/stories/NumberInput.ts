import { m, maxWidth, minWidth, p, width } from './storiesArgs'
import {
  buttonColorTokens,
  numberInputSpinButtonsTokens,
  numberInputVariantTokens,
  textColorTokens,
  textInputSizeTokens,
} from './storiesOptions'

/** The controls the stories of `NumberInput` show, on every platform. */
export const numberInputControls: string[] = [
  'defaultValue',
  'min',
  'max',
  'step',
  'smallStep',
  'largeStep',
  'locale',
  'shouldSnapOnStep',
  'shouldScrubOnWheel',
  'spinButtons',
  'incrementLabel',
  'decrementLabel',
  'variant',
  'size',
  'color',
  'textColor',
  'error',
  'disabled',
  'readOnly',
  'required',
  'fullWidth',
  'placeholder',
  'name',
  'aria-label',
  'p',
  'm',
  'width',
  'minWidth',
  'maxWidth',
]

/** The argTypes of `NumberInput`'s stories, on every platform. */
export const numberInputArgTypes = {
  defaultValue: {
    control: 'number',
    description: 'The number at first, when uncontrolled - changing it starts the story over.',
    table: { category: 'Content', defaultValue: { summary: 'null' } },
  },
  min: {
    control: 'number',
    description: 'The least number - what is typed or stepped is clamped to it.',
    table: { category: 'Behavior' },
  },
  max: {
    control: 'number',
    description: 'The greatest number.',
    table: { category: 'Behavior' },
  },
  step: {
    control: 'number',
    description: 'What the arrow keys and the buttons step by.',
    table: { category: 'Behavior', defaultValue: { summary: '1' } },
  },
  smallStep: {
    control: 'number',
    description: 'The step with Alt held.',
    table: { category: 'Behavior', defaultValue: { summary: '0.1' } },
  },
  largeStep: {
    control: 'number',
    description: 'The step with Shift held.',
    table: { category: 'Behavior', defaultValue: { summary: '10' } },
  },
  locale: {
    control: { type: 'select' },
    options: [undefined, 'en-US', 'de-DE', 'fa-IR', 'ar-EG', 'ja-JP'],
    description: "How the number is written and read - the document's when unset.",
    table: { category: 'Content' },
  },
  shouldSnapOnStep: {
    control: 'boolean',
    description: 'A step lands on the grid of `step`, counted from `min` (or 0).',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  shouldScrubOnWheel: {
    control: 'boolean',
    description: 'The mouse wheel steps the number while the field is focused.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  spinButtons: {
    control: { type: 'select' },
    options: numberInputSpinButtonsTokens,
    description: 'The step buttons: stacked at the end, either side of the field, or none.',
    table: { category: 'Layout', defaultValue: { summary: 'stacked' } },
  },
  incrementLabel: {
    control: 'text',
    description: 'Names the increase button - no built-in text.',
    table: { category: 'Content' },
  },
  decrementLabel: {
    control: 'text',
    description: 'Names the decrease button.',
    table: { category: 'Content' },
  },
  variant: {
    control: { type: 'select' },
    options: numberInputVariantTokens,
    description: 'The frame - as on TextInput.',
    table: { category: 'Visual', defaultValue: { summary: 'default' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: 'Padding and font size - resolves against `theme.sizes`.',
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: "The focus border and the buttons' hover - resolves to `theme.palette`.",
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  textColor: {
    control: { type: 'select' },
    options: textColorTokens,
    description: "The number's color - resolves against `theme.text`.",
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  error: {
    control: 'boolean',
    description: 'The error border, and the field `aria-invalid`.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Dimmed, taking no pointer or key.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  readOnly: {
    control: 'boolean',
    description: 'Takes no change: the keys, the wheel and the buttons do nothing.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  required: {
    control: 'boolean',
    description: 'Marks the field required.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  fullWidth: {
    control: 'boolean',
    description: 'Fills its container.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  placeholder: {
    control: 'text',
    description: 'Shown while there is no number.',
    table: { category: 'Content' },
  },
  name: {
    control: 'text',
    description: 'What a form submits the raw number as.',
    table: { category: 'Behavior' },
  },
  'aria-label': {
    control: 'text',
    description: 'Names the field - or its FormLabel does, in a FormControl.',
    table: { category: 'Content' },
  },
  p,
  m,
  width,
  minWidth,
  maxWidth,
} as const
