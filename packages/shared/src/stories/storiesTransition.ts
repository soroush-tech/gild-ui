// The argTypes and controls every transition around one child shares, and its easing, on every
// platform's Storybook.
import { transitionEasingTokens } from './storiesOptions'

/** The argTypes every transition around one child shares. */
export const transitionArgTypes = {
  isShown: {
    control: 'boolean',
    description: 'Whether the child is shown.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  shouldAppear: {
    control: 'boolean',
    description: 'Moves on the first render too, when shown.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  shouldMountOnEnter: {
    control: 'boolean',
    description: 'Keeps the child out of the tree until it is first shown.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  shouldUnmountOnExit: {
    control: 'boolean',
    description: 'Takes the child out of the tree once it is out.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  timeout: {
    control: 'number',
    description: 'How long it takes, in milliseconds. Empty takes the theme standard.',
    table: {
      category: 'Behavior',
      defaultValue: { summary: 'theme.transitions.duration.standard' },
    },
  },
} as const

export const transitionControls = [
  'isShown',
  'shouldAppear',
  'shouldMountOnEnter',
  'shouldUnmountOnExit',
  'timeout',
  'easing',
] as const

/** The argTypes every transition around one child shares, and its easing. */
export const transitionEasingArgTypes = {
  ...transitionArgTypes,
  easing: {
    control: { type: 'select' },
    options: transitionEasingTokens,
    description: 'Which easing of `theme.transitions.easing` it moves by.',
    table: { category: 'Behavior', defaultValue: { summary: 'standard' } },
  },
} as const
