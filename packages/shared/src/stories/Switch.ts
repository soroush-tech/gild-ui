import {
  backgroundTokens,
  switchColorTokens,
  switchEdgeTokens,
  switchSizeTokens,
  switchVariantTokens,
} from './storiesOptions'

/** The controls the stories of `Switch` show, on every platform. */
export const switchControls: string[] = [
  'checked',
  'disabled',
  'color',
  'bg',
  'size',
  'variant',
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
      'Track and thumb color when checked. Resolves to `theme.palette[color].dark` for the track and `theme.palette[color].main` for the thumb.',
    table: { category: 'Visual', defaultValue: { summary: 'default' } },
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
