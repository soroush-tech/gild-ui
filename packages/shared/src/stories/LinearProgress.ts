import { m } from './storiesArgs'
import {
  linearProgressColorTokens,
  linearProgressEasingTokens,
  linearProgressVariantTokens,
} from './storiesOptions'

/** The controls the stories of `LinearProgress` show, on every platform. */
export const linearProgressControls: string[] = [
  'variant',
  'color',
  'thickness',
  'value',
  'buffer',
  'valueBuffer',
  'min',
  'max',
  'spinning',
  'easing',
  'disableTransition',
  'showTrack',
  'round',
  'm',
]

/** The argTypes of `LinearProgress`'s stories, on every platform. */
export const linearProgressArgTypes = {
  variant: {
    control: { type: 'inline-radio' },
    options: linearProgressVariantTokens,
    description: 'Visual variant - looping animation, value-driven bar, or reversed loop.',
    table: { category: 'Visual', defaultValue: { summary: 'indeterminate' } },
  },
  color: {
    control: { type: 'select' },
    options: linearProgressColorTokens,
    description:
      'Bar color - resolves to `theme.palette[color].main`; `"inherit"` uses `currentColor`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  thickness: {
    control: { type: 'number' },
    description: 'Bar height in px (number) or raw CSS unit (string).',
    table: { category: 'Visual', defaultValue: { summary: '4' } },
  },
  value: {
    control: { type: 'number' },
    description: 'Progress value for the `"determinate"` variant (clamped between min and max).',
    table: { category: 'Progress' },
  },
  buffer: {
    control: 'boolean',
    description:
      'Renders a buffer bar driven by `valueBuffer` behind a `"determinate"` bar, with a dotted leading edge.',
    table: { category: 'Progress', defaultValue: { summary: 'false' } },
  },
  valueBuffer: {
    control: { type: 'number' },
    description: 'Buffer value when `buffer` is set (clamped between min and max).',
    table: { category: 'Progress' },
  },
  min: {
    control: { type: 'number' },
    description: 'Minimum value for the `"determinate"` variant.',
    table: { category: 'Progress', defaultValue: { summary: '0' } },
  },
  max: {
    control: { type: 'number' },
    description: 'Maximum value for the `"determinate"` variant.',
    table: { category: 'Progress', defaultValue: { summary: '100' } },
  },
  spinning: {
    control: 'boolean',
    description:
      'Sends the value-length segment travelling along a `"determinate"` track, wrapping past the end back to the beginning.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  easing: {
    control: { type: 'inline-radio' },
    options: linearProgressEasingTokens,
    description: 'Timing function for the value transition and the `spinning` travel.',
    table: { category: 'Visual', defaultValue: { summary: 'linear' } },
  },
  disableTransition: {
    control: 'boolean',
    description:
      'Shows a new value at once, with no transition - for a value that changes continuously.',
    table: { category: 'Progress', defaultValue: { summary: 'false' } },
  },
  showTrack: {
    control: 'boolean',
    description: 'Renders the faint track behind the bars (dotted edge when `buffer` is set).',
    table: { category: 'Visual', defaultValue: { summary: 'true' } },
  },
  round: {
    control: 'boolean',
    description: "Rounds the bar's corners into a pill shape.",
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  m,
} as const

/** The args of the stories that only set props, by story, on every platform. */
export const linearProgressStoryArgs = {
  default: {
    variant: 'indeterminate',
    color: 'primary',
  },
  determinate: {
    variant: 'determinate',
    value: 70,
    color: 'primary',
  },
  buffer: {
    variant: 'determinate',
    buffer: true,
    value: 40,
    valueBuffer: 70,
    color: 'primary',
  },
  query: {
    variant: 'query',
    color: 'primary',
  },
} as const
