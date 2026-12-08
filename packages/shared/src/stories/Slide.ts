import { transitionControls, transitionEasingArgTypes } from './storiesTransition'
import { slideDirectionTokens } from './storiesOptions'

/** The controls the stories of `Slide` show, on every platform. */
export const slideControls: string[] = [...transitionControls, 'direction']

/** The argTypes of `Slide`'s stories, on every platform. */
export const slideArgTypes = {
  ...transitionEasingArgTypes,
  direction: {
    control: { type: 'inline-radio' },
    options: slideDirectionTokens,
    description: 'The edge it slides in from. Mirrored in right-to-left pages.',
    table: { category: 'Layout', defaultValue: { summary: 'down' } },
  },
} as const
