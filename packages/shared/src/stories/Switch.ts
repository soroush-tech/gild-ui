import {
  backgroundTokens,
  switchColorTokens,
  switchEdgeTokens,
  switchShapeTokens,
  switchSizeTokens,
  switchVariantTokens,
} from './storiesOptions'

/** The controls the stories of `Switch` show, on every platform. */
export const switchControls: string[] = [
  'checked',
  'disabled',
  'color',
  'hasFixedThumb',
  'hasFixedTrack',
  'bg',
  'size',
  'variant',
  'shape',
  'marked',
  'edge',
  'children',
  'm',
]

// Every platform adds its own `children`, then `m`.
/** The argTypes of `Switch`'s stories, on every platform. */
export const switchArgTypes = {
  checked: {
    control: 'boolean',
    description: 'Controlled checked state.',
    table: { category: 'Visual' },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables the switch.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: switchColorTokens,
    description:
      'Track and thumb color when checked: `theme.palette[color].dark` for the track and `theme.palette[color].light` for the thumb. Off, `theme.control.track` and `theme.control.thumb`.',
    table: { category: 'Visual', defaultValue: { summary: 'default' } },
  },
  hasFixedThumb: {
    control: 'boolean',
    description:
      'Keeps the thumb in `theme.control.thumb` when checked: only the track changes colour.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  hasFixedTrack: {
    control: 'boolean',
    description:
      'Keeps the track in `theme.control.track` when checked: only the thumb changes colour, to `palette[color].main`. With `hasFixedThumb` too, only the place of the thumb shows the state.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  bg: {
    control: { type: 'select' },
    options: backgroundTokens,
    description:
      'Track background color in the unchecked state. Uses `theme.background` tokens. Defaults to `theme.background.primary` when not set.',
    table: { category: 'Visual' },
  },
  size: {
    control: { type: 'inline-radio' },
    options: switchSizeTokens,
    description: 'Track and thumb size. Applies to both `"outside"` and `"inside"` variants.',
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  variant: {
    control: { type: 'inline-radio' },
    options: switchVariantTokens,
    description:
      '`"outside"` - thumb overflows the track vertically. `"inside"` - thumb is contained within the track. The `size` prop works for both.',
    table: { category: 'Visual', defaultValue: { summary: 'outside' } },
  },
  shape: {
    control: { type: 'inline-radio' },
    options: switchShapeTokens,
    description:
      '`"pill"` - a pill track and a circle thumb. `"rounded"` - the theme\'s radius (`defaults.borderRadius`, else `md`) on the track and the thumb, kept under half of each side. Works with either variant.',
    table: { category: 'Visual', defaultValue: { summary: 'pill' } },
  },
  marked: {
    control: 'boolean',
    description:
      'Shows ✓/✕ indicators. For `"outside"`, SVG icons appear inside the thumb. For `"inside"`, marks appear as CSS pseudo-elements in the track.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  edge: {
    control: { type: 'inline-radio' },
    options: switchEdgeTokens,
    description:
      'Applies a negative margin to counteract root padding on the given side. Useful when the switch sits at the edge of a layout.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
} as const
