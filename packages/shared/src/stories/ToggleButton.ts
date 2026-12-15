import { buttonColorTokens, tableSizeTokens } from './storiesOptions'
import { buttonArgTypes } from './Button'

/** The controls the stories of `ToggleButton` show, on every platform. */
export const toggleButtonControls: string[] = [
  'value',
  'isSelected',
  'color',
  'size',
  'fullWidth',
  'disabled',
  'loading',
]

/** The argTypes of `ToggleButton`'s stories, on every platform. */
export const toggleButtonArgTypes = {
  value: {
    control: 'text',
    description: 'The value associated with the button inside a `ToggleButtonGroup`.',
    table: { category: 'Content' },
  },
  isSelected: {
    control: 'boolean',
    description:
      'Active state - inferred from the group value when omitted. Drives `aria-pressed`.',
    table: { category: 'Behavior' },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: 'Active-state color - resolves against `theme.palette`. Inherited from the group.',
    table: { category: 'Visual', defaultValue: { summary: 'default' } },
  },
  size: {
    control: { type: 'select' },
    options: tableSizeTokens,
    description:
      'Padding and font size - resolves against `theme.sizes`. Inherited from the group.',
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  // Button's `fullWidth` control, described for a toggle button.
  fullWidth: {
    ...buttonArgTypes.fullWidth,
    description: 'Stretches the button to fill its container.',
  },
  disabled: {
    control: 'boolean',
    description: 'Disables the button. Inherited from the group.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  loading: {
    control: 'boolean',
    description: 'Shows loading indicator and disables the button - e.g. while a toggle saves.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
} as const
