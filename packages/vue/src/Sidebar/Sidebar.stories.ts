import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { sidebarCatalog } from '@gild-ui/core/catalog/entries'
import { bg } from '../testing/stories/storiesArgs'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Sidebar } from './Sidebar'
import { SidebarItem } from './SidebarItem'

// The args as the rail's props: the example's own, which always name the rail, without its
// `children` - each story gives the rail its own items.
type RailArgs = Record<string, unknown> & { 'aria-label': string; isOpen?: boolean }
const propsOf = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props as RailArgs
}

const meta: Meta = {
  title: 'Theme/Sidebar',
  component: storyComponent(Sidebar),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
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
      ],
    },
  },
  args: exampleArgs(sidebarCatalog.example),
  argTypes: {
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
        "The panel column's content - the `panel` slot, rendered in place - in the server-rendered markup. Takes the place of `hasPanel`.",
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
    hasPanel: {
      control: 'boolean',
      description:
        "Render a second column holding the selected item's default slot. Off by default, where it renders inline in the item row instead.",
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
  },
  render: (args) => ({
    render: () =>
      h(Sidebar, propsOf(args), () => [
        h(SidebarItem, { icon: 'folder', label: 'Directory', isSelected: true }),
        h(SidebarItem, { icon: 'history', label: 'Gist history' }),
        h(SidebarItem, { icon: 'edit_note', label: 'Drafts' }),
        h(SidebarItem, { icon: 'terminal', label: 'Terminal console' }),
        h(Typography, { variant: 'caption', color: 'secondary', p: 2, mt: 'auto' }, () => 'v1.1.0'),
      ]),
  }),
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Open: Story = {
  args: { isOpen: true },
}

// A right-anchored rail: open labels render to the left of their icons and
// content pins to the right edge.
export const RightAnchored: Story = {
  args: { anchor: 'right', isOpen: true },
}

export const Tinted: Story = {
  args: { isOpen: true, bg: 'paper' },
}

const PANELS = [
  { id: 'directory', icon: 'folder', label: 'Directory', lines: ['README.md', 'notes.md'] },
  { id: 'gists', icon: 'history', label: 'Gist history', lines: ['snippet.ts', 'scratch.md'] },
  { id: 'drafts', icon: 'edit_note', label: 'Drafts', lines: ['Untitled', 'Release post'] },
] as const

/**
 * With `hasPanel`, the selected item's default slot renders in a second column
 * instead of inside its row. Click an item to switch panels, or click the
 * selected one again to close it - with nothing selected the column disappears
 * rather than leaving an empty gap.
 */
export const WithPanel: Story = {
  args: { isOpen: false, hasPanel: true },
  // Selection is the consumer's, as everywhere else in this component - the rail
  // only decides where the selected item's content is rendered.
  render: (args) => ({
    setup() {
      const selected = ref<string | null>('directory')
      return () => {
        const rail = propsOf(args)
        return h(
          Sidebar,
          {
            ...rail,
            'aria-label': rail['aria-label'] ?? 'Editor panels',
            isOpen: rail.isOpen ?? false,
            hasPanel: true,
          },
          () =>
            PANELS.map(({ id, icon, label, lines }) =>
              h(
                SidebarItem,
                {
                  key: id,
                  icon,
                  label,
                  isSelected: selected.value === id,
                  onSelect: () => (selected.value = selected.value === id ? null : id),
                },
                () =>
                  h(Flex, { flexDirection: 'column', gap: 1, p: 2 }, () => [
                    h(Typography, { variant: 'subtitle2', m: 0 }, () => label),
                    ...lines.map((line) =>
                      h(
                        Typography,
                        { key: line, variant: 'body2', color: 'secondary', m: 0 },
                        () => line
                      )
                    ),
                  ])
              )
            )
        )
      }
    },
  }),
}

// The panel is independent of `isOpen`, so an icons-only rail can sit beside an
// open panel - and a right-anchored rail keeps the panel on its inner side.
export const PanelOpenRail: Story = {
  ...WithPanel,
  args: { isOpen: true, hasPanel: true },
}

export const PanelRightAnchored: Story = {
  ...WithPanel,
  args: { isOpen: true, hasPanel: true, anchor: 'right' },
}

// `panelProps` restyles or re-tags the column - here an `<aside>` on its own
// surface, wider than the default, separated from the rail by a rule.
export const PanelStyled: Story = {
  ...WithPanel,
  args: {
    isOpen: true,
    hasPanel: true,
    bg: 'grid',
    panelProps: { as: 'aside', bg: 'paper', width: '22rem', borderLeft: 'thin' },
  },
}

/**
 * A navigation rail: `layout="stacked"` puts each label under its icon, in a rail of one width,
 * always shown. Its items are links - `href` makes an anchor, and the current page is marked
 * `aria-current` in place of `aria-pressed`.
 */
export const NavigationRail: Story = {
  args: { layout: 'stacked', bg: 'paper' },
  render: (args) => ({
    render: () =>
      h(Sidebar, { ...propsOf(args), 'aria-label': 'Primary' }, () => [
        h(SidebarItem, {
          icon: 'home',
          label: 'Home',
          href: '#home',
          isSelected: true,
          'aria-current': 'page',
          'aria-pressed': undefined,
        }),
        h(SidebarItem, {
          icon: 'grid_view',
          label: 'Get started',
          href: '#start',
          'aria-pressed': undefined,
        }),
        h(SidebarItem, {
          icon: 'add_circle',
          label: 'Components',
          href: '#components',
          'aria-pressed': undefined,
        }),
        h(SidebarItem, {
          icon: 'inventory_2',
          label: 'Packages',
          href: '#packages',
          'aria-pressed': undefined,
        }),
        h(SidebarItem, {
          icon: 'palette',
          label: 'Styles',
          href: '#styles',
          'aria-pressed': undefined,
        }),
      ]),
  }),
}

/**
 * `panel` is the second column's content, rendered in place - so it is in the server-rendered
 * markup, which a panel ported in through `hasPanel` is not. For a panel the page already knows:
 * a navigation tree beside a navigation rail.
 */
export const NavigationRailWithPanel: Story = {
  args: { layout: 'stacked', bg: 'paper' },
  render: (args) => ({
    render: () =>
      h(
        Sidebar,
        {
          ...propsOf(args),
          'aria-label': 'Primary',
          panelProps: { 'aria-label': 'Components', bg: 'secondary', p: 2 },
        },
        {
          panel: () =>
            h(Flex, { flexDirection: 'column', gap: 1 }, () => [
              h(Typography, { variant: 'subtitle2', m: 0 }, () => 'Components'),
              h(Typography, { variant: 'body2', m: 0 }, () => 'Button'),
              h(Typography, { variant: 'body2', m: 0 }, () => 'Tabs'),
            ]),
          default: () => [
            h(SidebarItem, {
              icon: 'home',
              label: 'Home',
              href: '#home',
              'aria-pressed': undefined,
            }),
            h(SidebarItem, {
              icon: 'add_circle',
              label: 'Components',
              href: '#components',
              isSelected: true,
              'aria-current': 'page',
              'aria-pressed': undefined,
            }),
            h(SidebarItem, {
              icon: 'palette',
              label: 'Styles',
              href: '#styles',
              'aria-pressed': undefined,
            }),
          ],
        }
      ),
  }),
}
