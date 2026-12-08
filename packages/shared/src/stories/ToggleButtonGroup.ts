import { borderRadius } from './storiesArgs'
import { buttonColorTokens, tableSizeTokens } from './storiesOptions'

/** The controls the stories of `ToggleButtonGroup` show, on every platform. */
export const toggleButtonGroupControls: string[] = [
  'isExclusive',
  'color',
  'size',
  'borderRadius',
  'orientation',
  'disabled',
  'fullWidth',
]

/** The argTypes of `ToggleButtonGroup`'s stories, on every platform. */
export const toggleButtonGroupArgTypes = {
  borderRadius: {
    ...borderRadius,
    description: "Rounds the group's outer corners only - resolves from `theme.radii`.",
  },
  isExclusive: {
    control: 'boolean',
    description: 'Only one child value can be selected at a time.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: 'Selected-state color for all children - resolves against `theme.palette`.',
    table: { category: 'Visual' },
  },
  size: {
    control: { type: 'select' },
    options: tableSizeTokens,
    description: 'Density for all children - resolves against `theme.sizes`.',
    table: { category: 'Layout' },
  },
  orientation: {
    control: { type: 'select' },
    options: ['horizontal', 'vertical'],
    description: 'Layout flow direction.',
    table: { category: 'Layout', defaultValue: { summary: 'horizontal' } },
  },
  disabled: {
    control: 'boolean',
    description: 'Disables all children.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  fullWidth: {
    control: 'boolean',
    description: 'Group fills its container; children share the width.',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
} as const
