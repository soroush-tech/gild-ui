/** The controls the stories of `Snackbar` show, on every platform. */
export const snackbarControls: string[] = [
  'message',
  'autoHideDuration',
  'resumeHideDuration',
  'shape',
  'borderRadius',
  'layer',
]

/**
 * The argTypes of `Snackbar`'s stories, on every platform - all but `message`, which each platform
 * describes in its own terms.
 */
export const snackbarArgTypes = {
  autoHideDuration: {
    control: 'number',
    description: 'How long it stays, in milliseconds. Empty: until it is closed.',
    table: { category: 'Behavior' },
  },
  resumeHideDuration: {
    control: 'number',
    description: 'How long it stays once the pointer or focus has left it.',
    table: { category: 'Behavior', defaultValue: { summary: 'half of autoHideDuration' } },
  },
  shape: {
    control: { type: 'inline-radio' },
    options: ['square', 'rounded', 'pill'],
    description: 'The corners: none, the radius of `borderRadius`, or a full round.',
    table: { category: 'Visual', defaultValue: { summary: 'rounded' } },
  },
  borderRadius: {
    control: { type: 'select' },
    options: ['sq', 'sm', 'md', 'lg'],
    description: "The radius of a 'rounded' snackbar, from `theme.radii`.",
    table: { category: 'Visual' },
  },
  layer: {
    control: { type: 'select' },
    options: ['appBar', 'drawer', 'modal', 'snackbar', 'tooltip'],
    description: 'Stacking layer from `theme.zOrder`.',
    table: { category: 'Layout', defaultValue: { summary: 'snackbar' } },
  },
} as const
