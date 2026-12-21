import { m } from './storiesArgs'
import {
  circularProgressColorTokens,
  circularProgressEasingTokens,
  circularProgressVariantTokens,
} from './storiesOptions'

/** The controls the stories of `CircularProgress` show, on every platform. */
export const circularProgressControls: string[] = [
  'variant',
  'color',
  'size',
  'thickness',
  'value',
  'min',
  'max',
  'disableShrink',
  'spinning',
  'easing',
  'disableTransition',
  'showTrack',
  'm',
]

/** The argTypes of `CircularProgress`'s stories, on every platform. */
export const circularProgressArgTypes = {
  variant: {
    control: { type: 'inline-radio' },
    options: circularProgressVariantTokens,
    description: 'Visual variant - looping animation or value-driven arc.',
    table: { category: 'Visual', defaultValue: { summary: 'indeterminate' } },
  },
  color: {
    control: { type: 'select' },
    options: circularProgressColorTokens,
    description:
      'Stroke color - resolves to `theme.palette[color].main`; `"inherit"` uses `currentColor`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  size: {
    control: { type: 'number' },
    description: 'Width and height in px (number) or raw CSS unit (string).',
    table: { category: 'Visual', defaultValue: { summary: '40' } },
  },
  thickness: {
    control: { type: 'number', min: 1, max: 10, step: 0.2 },
    description: 'SVG stroke width in viewBox user units.',
    table: { category: 'Visual', defaultValue: { summary: '3.6' } },
  },
  value: {
    control: { type: 'number' },
    description: 'Progress value for the `"determinate"` variant (clamped between min and max).',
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
  disableShrink: {
    control: 'boolean',
    description: 'Disables the stroke shrink/expand keyframe animation (`"indeterminate"` only).',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  spinning: {
    control: 'boolean',
    description:
      'Applies rotation animation to `"determinate"` - arc length reflects `value` while the spinner still rotates.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  easing: {
    control: { type: 'inline-radio' },
    options: circularProgressEasingTokens,
    description: 'Timing function for the rotation animation.',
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
    description: 'Renders a faint full-ring track behind the progress arc.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  m,
} as const
