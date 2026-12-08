import { fabMenuAlignValues, fabMenuDirectionValues } from '@gild-ui/core/catalog/entries'
import { buttonColorTokens, textInputSizeTokens } from './storiesOptions'

/** The controls the stories of `FabMenu` show, on every platform. */
export const fabMenuControls: string[] = ['direction', 'align', 'color', 'size', 'isOpen', 'label']

/**
 * The argTypes of `FabMenu`'s stories, on every platform - all but `label`, which each platform
 * describes in its own terms.
 */
export const fabMenuArgTypes = {
  direction: {
    control: { type: 'inline-radio' },
    options: fabMenuDirectionValues,
    description: 'Which way the actions go from the trigger.',
    table: { category: 'Layout', defaultValue: { summary: 'up' } },
  },
  align: {
    control: { type: 'inline-radio' },
    options: fabMenuAlignValues,
    description: 'The edge of the trigger the actions line up with.',
    table: { category: 'Layout', defaultValue: { summary: 'the side with more room' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description: "The trigger's color, from `theme.palette`.",
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  size: {
    control: { type: 'select' },
    options: textInputSizeTokens,
    description: "The trigger's size, and the items'.",
    table: { category: 'Visual', defaultValue: { summary: 'md' } },
  },
  isOpen: {
    control: 'boolean',
    description: 'Whether the actions are shown. Unset, it opens and closes itself.',
    table: { category: 'State' },
  },
} as const
