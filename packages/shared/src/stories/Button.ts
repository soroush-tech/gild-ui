import { m, p } from './storiesArgs'
import {
  borderRadiiTokens,
  buttonColorTokens,
  buttonLoadingPositionTokens,
  buttonShapeTokens,
  buttonSizeTokens,
  buttonVariantTokens,
} from './storiesOptions'

/** The controls the stories of `Button` show, on every platform. */
export const buttonControls: string[] = [
  'children',
  'variant',
  'color',
  'size',
  'shape',
  'borderRadius',
  'fullWidth',
  'disabled',
  'loading',
  'loadingPosition',
  'href',
  'm',
  'p',
]

/**
 * The argTypes of `Button`'s stories, on every platform - all but `children`, which each platform
 * describes in its own terms.
 */
export const buttonArgTypes = {
  variant: {
    control: { type: 'inline-radio' },
    options: buttonVariantTokens,
    description: 'Visual style - filled, stroked, or ghost.',
    table: { category: 'Visual', defaultValue: { summary: 'contained' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: 'Color palette - resolves from `theme.palette[color]`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  size: {
    control: { type: 'inline-radio' },
    options: buttonSizeTokens,
    description: 'Controls padding and font size.',
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  fullWidth: {
    control: 'boolean',
    description: 'Stretch button to full container width.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables the button.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  loading: {
    control: 'boolean',
    description: 'Shows loading indicator and disables the button.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  shape: {
    control: { type: 'inline-radio' },
    options: buttonShapeTokens,
    description:
      'Corner shape - sets the default `borderRadius`. `borderRadius` prop always overrides.',
    table: { category: 'Visual', defaultValue: { summary: 'rounded' } },
  },
  borderRadius: {
    control: { type: 'inline-radio' },
    options: borderRadiiTokens,
    description:
      'Border radius token from `theme.radii`. Overrides `shape`. Only meaningful when `shape="rounded"`.',
    table: { category: 'Visual' },
  },
  loadingPosition: {
    control: { type: 'inline-radio' },
    options: buttonLoadingPositionTokens,
    description: 'Where the loading indicator appears relative to the label.',
    table: { category: 'Visual', defaultValue: { summary: 'center' } },
  },
  href: {
    control: 'text',
    description: 'URL to link to. If defined, the root renders as an `a` element.',
    table: { category: 'Content' },
  },
  m,
  p,
} as const
