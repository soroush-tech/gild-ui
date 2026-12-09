import { borderRadiiTokens, buttonSizeTokens, buttonVariantTokens } from './storiesOptions'
import { buttonArgTypes } from './Button'

/** The controls the stories of `ButtonGroup` show, on every platform. */
export const buttonGroupControls: string[] = [
  'variant',
  'color',
  'size',
  'orientation',
  'borderRadius',
  'disabled',
  'fullWidth',
  'as',
]

/** The argTypes of `ButtonGroup`'s stories, on every platform. */
export const buttonGroupArgTypes = {
  as: {
    control: { type: 'select' },
    options: ['div', 'section', 'nav'],
    description: 'Overrides the root element.',
    table: { category: 'Layout', defaultValue: { summary: 'div' } },
  },
  variant: {
    control: { type: 'select' },
    options: buttonVariantTokens,
    description: 'Visual style for all child buttons.',
    table: { category: 'Visual', defaultValue: { summary: 'outlined' } },
  },
  // Button's `color` control, described for the whole group.
  color: {
    ...buttonArgTypes.color,
    description: 'Color palette for all child buttons - resolves against `theme.palette`.',
  },
  size: {
    control: { type: 'select' },
    options: buttonSizeTokens,
    description: 'Density for all child buttons - resolves against `theme.sizes`.',
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  orientation: {
    control: { type: 'select' },
    options: ['horizontal', 'vertical'],
    description: 'Layout flow direction.',
    table: { category: 'Layout', defaultValue: { summary: 'horizontal' } },
  },
  borderRadius: {
    control: { type: 'select' },
    options: borderRadiiTokens,
    description: "Group corner radius - rounds the group's outer corners only.",
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables all child buttons.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  fullWidth: {
    control: 'boolean',
    description: 'Group fills its container; children share the width.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
} as const
