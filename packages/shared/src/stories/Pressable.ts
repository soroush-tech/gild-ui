import { buttonColorTokens, pressableFeedbackTokens } from './storiesOptions'

/** The controls the stories of `Pressable` show, on every platform. */
export const pressableControls: string[] = [
  'as',
  'feedback',
  'color',
  'activeOpacity',
  'disabled',
  'href',
  'target',
  'rel',
  'type',
  'p',
  'borderRadius',
]

/** The argTypes of `Pressable`'s stories, on every platform. */
export const pressableArgTypes = {
  target: {
    control: { type: 'select' },
    options: ['_self', '_blank', '_parent', '_top'],
    description: 'Anchor `target` - only meaningful with `href`.',
    table: { category: 'Behavior' },
  },
  rel: {
    control: 'text',
    description: 'Anchor `rel` - only meaningful with `href`.',
    table: { category: 'Behavior' },
  },
  type: {
    control: { type: 'select' },
    options: ['button', 'submit', 'reset'],
    description:
      'Emitted only for `as="button"`, so a surface in a form never submits by accident.',
    table: { category: 'Behavior', defaultValue: { summary: 'button' } },
  },
  as: {
    control: { type: 'inline-radio' },
    options: ['div', 'button', 'span'],
    description:
      'Element to render. `div` (default) and any other tag get button semantics via a ' +
      'role, tab stop, and Enter/Space handling; `button` is native.',
    table: { category: 'Behavior', defaultValue: { summary: 'div' } },
  },
  feedback: {
    control: { type: 'inline-radio' },
    options: pressableFeedbackTokens,
    description:
      'Feedback shown while held - `none` leaves the content untouched, `opacity` dims it, ' +
      '`highlight` tints the surface behind it.',
    table: { category: 'Behavior', defaultValue: { summary: 'none' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: 'Palette the `highlight` tint derives from - resolves against `theme.palette`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  activeOpacity: {
    control: { type: 'range', min: 0, max: 1, step: 0.05 },
    description: 'Opacity held content fades to under `feedback="opacity"`.',
    table: { category: 'Behavior', defaultValue: { summary: '0.7' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables the surface - suppresses press feedback and the pointer cursor.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  href: {
    control: 'text',
    description: 'Renders an `a` element instead of the default `div` when set.',
    table: { category: 'Behavior' },
  },
  p: {
    control: { type: 'select' },
    options: [0, 1, 2, 3, 4],
    description: 'Padding - resolves from `theme.space`. Zero by default, like every other box.',
    table: { category: 'Spacing', type: { summary: 'space' }, defaultValue: { summary: '0' } },
  },
  borderRadius: {
    control: { type: 'select' },
    options: ['sm', 'md', 'lg'],
    description: 'Border radius - resolves from `theme.radii`. Clips the `highlight` tint.',
    table: { category: 'Visual', type: { summary: 'sm | md | lg' } },
  },
} as const
