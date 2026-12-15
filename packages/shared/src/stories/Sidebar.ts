import { bg } from './storiesArgs'

/** The controls the stories of `Sidebar` show, on every platform. */
export const sidebarControls: string[] = [
  'isOpen',
  'anchor',
  'variant',
  'layout',
  'expandedWidth',
  'collapsedWidth',
  'stackedWidth',
  'hasPanel',
  'panelWidth',
  'bg',
  'aria-label',
]

/** The argTypes of `Sidebar`'s stories, on every platform - each describes its own `hasPanel`. */
export const sidebarArgTypes = {
  isOpen: {
    control: 'boolean',
    description:
      'Whether item labels are shown. Controlled by the consumer (e.g. an app-bar menu button).',
    table: { category: 'Layout' },
  },
  anchor: {
    control: 'radio',
    options: ['left', 'right'],
    description: 'Screen edge the rail hugs - labels render away from it.',
    table: { category: 'Layout' },
  },
  variant: {
    control: 'radio',
    options: ['text', 'outlined', 'plain'],
    description: "Default variant for every item - an item's own `variant` wins.",
    table: { category: 'Visual', defaultValue: { summary: 'text' } },
  },
  layout: {
    control: 'radio',
    options: ['inline', 'stacked'],
    description:
      'How the items are laid out: `inline` is the collapsible icon rail, a label beside its icon while open; `stacked` is a navigation rail - each label under its icon, always shown.',
    table: { category: 'Layout', defaultValue: { summary: 'inline' } },
  },
  stackedWidth: {
    control: 'text',
    description: 'Rail width of a `stacked` layout.',
    table: { category: 'Layout', defaultValue: { summary: '5.5rem' } },
  },
  panel: {
    control: false,
    description:
      "The panel column's content, rendered in place - in the server-rendered markup. Takes the place of `hasPanel`.",
    table: { category: 'Content' },
  },
  expandedWidth: {
    control: 'text',
    description: 'Rail width while open.',
    table: { category: 'Layout' },
  },
  collapsedWidth: {
    control: 'text',
    description: 'Rail width while collapsed (icons only).',
    table: { category: 'Layout' },
  },
  // Each platform names what the panel holds: the selected item's content.
  hasPanel: {
    control: 'boolean',
    table: { category: 'Layout', defaultValue: { summary: 'false' } },
  },
  panelWidth: {
    control: 'text',
    description: 'Width of the panel column. Only meaningful with `hasPanel`.',
    table: { category: 'Layout', defaultValue: { summary: '18rem' } },
  },
  panelProps: {
    control: false,
    description:
      'Props for the panel column - any `Flex` prop, plus `as`. Overrides `panelWidth` and the derived `aria-label`.',
    table: { category: 'Layout' },
  },
  bg,
  'aria-label': {
    control: 'text',
    description: 'Accessible name of the navigation landmark.',
    table: { category: 'Content' },
  },
} as const

/** The args of `Sidebar`'s panel and navigation-rail stories, on every platform. */
export const sidebarStoryArgs = {
  panelOpenRail: { isOpen: true, hasPanel: true },
  panelRightAnchored: { isOpen: true, hasPanel: true, anchor: 'right' },
  panelStyled: {
    isOpen: true,
    hasPanel: true,
    bg: 'grid',
    panelProps: { as: 'aside', bg: 'paper', width: '22rem', borderLeft: 'thin' },
  },
  navigationRail: { layout: 'stacked', bg: 'paper' },
} as const
