import { transitionControls, transitionEasingArgTypes } from './storiesTransition'
import { collapseOrientationTokens } from './storiesOptions'

/** The controls the stories of `Collapse` show, on every platform. */
export const collapseControls: string[] = [...transitionControls, 'orientation', 'collapsedSize']

/** The argTypes of `Collapse`'s stories, on every platform. */
export const collapseArgTypes = {
  ...transitionEasingArgTypes,
  orientation: {
    control: { type: 'inline-radio' },
    options: collapseOrientationTokens,
    description: 'Which way it opens - by its height, or its width.',
    table: { category: 'Layout', defaultValue: { summary: 'vertical' } },
  },
  collapsedSize: {
    control: 'text',
    description: 'The height - or width - it keeps when closed. A number is pixels.',
    table: { category: 'Layout', defaultValue: { summary: '0' } },
  },
} as const
