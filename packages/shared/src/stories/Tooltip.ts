import { tooltipPlacementValues } from '@gild-ui/core/catalog/entries'

/** The controls the stories of `Tooltip` show, on every platform. */
export const tooltipControls: string[] = [
  'title',
  'placement',
  'hasArrow',
  'enterDelay',
  'leaveDelay',
  'shouldDescribeChild',
  'isDescriptionPersistent',
  'isInteractive',
  'shouldOpenOnHover',
  'shouldOpenOnFocus',
  'shouldOpenOnTouch',
  'layer',
]

/** The argTypes of `Tooltip`'s stories, on every platform. */
export const tooltipArgTypes = {
  title: {
    control: 'text',
    description: 'What it says. Nothing says no tooltip.',
    table: { category: 'Content' },
  },
  placement: {
    control: { type: 'select' },
    options: tooltipPlacementValues,
    description: 'The side of the child, and the end it lines up with. Flips for want of room.',
    table: { category: 'Layout', defaultValue: { summary: 'top' } },
  },
  hasArrow: {
    control: 'boolean',
    description: 'An arrow towards the middle of the child.',
    table: { category: 'Visual', defaultValue: { summary: 'false' } },
  },
  enterDelay: {
    control: 'number',
    description: 'Before it opens, in milliseconds.',
    table: { category: 'Behavior', defaultValue: { summary: '100' } },
  },
  leaveDelay: {
    control: 'number',
    description: 'After the pointer or focus has left, in milliseconds.',
    table: { category: 'Behavior', defaultValue: { summary: '0' } },
  },
  shouldDescribeChild: {
    control: 'boolean',
    description: 'Describes the child instead of naming it.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  isDescriptionPersistent: {
    control: 'boolean',
    description: 'With shouldDescribeChild: describes the child while the tooltip is closed too.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  isInteractive: {
    control: 'boolean',
    description:
      'Whether the pointer can move onto the tooltip. False: it takes no pointer events, so a click goes to what is under it.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  shouldOpenOnHover: {
    control: 'boolean',
    description: 'Opens on hover.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  shouldOpenOnFocus: {
    control: 'boolean',
    description: 'Opens on keyboard focus.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  shouldOpenOnTouch: {
    control: 'boolean',
    description: 'Opens on a long touch.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  layer: {
    control: { type: 'select' },
    options: ['appBar', 'drawer', 'modal', 'snackbar', 'tooltip'],
    description: 'Stacking layer from `theme.zOrder`.',
    table: { category: 'Layout', defaultValue: { summary: 'tooltip' } },
  },
} as const
