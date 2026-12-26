import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { sidebarArgTypes, sidebarControls, sidebarStoryArgs } from '@gild-ui/shared/stories/Sidebar'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
import { exampleArgs } from '#src/utils/test/renderExample'
import { Sidebar } from './Sidebar'
import { sidebarCatalog } from '@gild-ui/core/catalog/entries'
import { SidebarItem } from '../SidebarItem'

const meta: Meta<typeof Sidebar> = {
  title: 'Theme/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: sidebarControls },
  },
  args: exampleArgs(sidebarCatalog.example),
  argTypes: {
    ...sidebarArgTypes,
    hasPanel: {
      ...sidebarArgTypes.hasPanel,
      description:
        "Render a second column holding the selected item's `children`. Off by default, where children render inline in the item row instead.",
    },
  },
  render: (args) => (
    <Sidebar {...args}>
      <SidebarItem icon="folder" label="Directory" isSelected />
      <SidebarItem icon="history" label="Gist history" />
      <SidebarItem icon="edit_note" label="Drafts" />
      <SidebarItem icon="terminal" label="Terminal console" />
      <Typography variant="caption" color="secondary" p={2} mt="auto">
        v1.1.0
      </Typography>
    </Sidebar>
  ),
}

export default meta
type Story = StoryObj<typeof Sidebar>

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

type SidebarArgs = Partial<ComponentProps<typeof Sidebar>>

const PANELS = [
  { id: 'directory', icon: 'folder', label: 'Directory', lines: ['README.md', 'notes.md'] },
  { id: 'gists', icon: 'history', label: 'Gist history', lines: ['snippet.ts', 'scratch.md'] },
  { id: 'drafts', icon: 'edit_note', label: 'Drafts', lines: ['Untitled', 'Release post'] },
] as const

// Selection is the consumer's, as everywhere else in this component - the rail
// only decides where the selected item's children are rendered.
const PanelDemo = (args: SidebarArgs) => {
  const [selected, setSelected] = useState<string | null>('directory')

  return (
    <Sidebar
      {...args}
      aria-label={args['aria-label'] ?? 'Editor panels'}
      isOpen={args.isOpen ?? false}
      hasPanel
    >
      {PANELS.map(({ id, icon, label, lines }) => (
        <SidebarItem
          key={id}
          icon={icon}
          label={label}
          isSelected={selected === id}
          onSelect={() => setSelected(selected === id ? null : id)}
        >
          <Flex flexDirection="column" gap={1} p={2}>
            <Typography variant="subtitle2" m={0}>
              {label}
            </Typography>
            {lines.map((line) => (
              <Typography key={line} variant="body2" color="secondary" m={0}>
                {line}
              </Typography>
            ))}
          </Flex>
        </SidebarItem>
      ))}
    </Sidebar>
  )
}

/**
 * With `hasPanel`, the selected item's children render in a second column
 * instead of inside its row. Click an item to switch panels, or click the
 * selected one again to close it - with nothing selected the column disappears
 * rather than leaving an empty gap.
 */
export const WithPanel: Story = {
  args: { isOpen: false, hasPanel: true },
  render: (args) => <PanelDemo {...args} />,
}

// The panel is independent of `isOpen`, so an icons-only rail can sit beside an
// open panel - and a right-anchored rail keeps the panel on its inner side.
export const PanelOpenRail: Story = {
  ...WithPanel,
  args: sidebarStoryArgs.panelOpenRail,
}

export const PanelRightAnchored: Story = {
  ...WithPanel,
  args: sidebarStoryArgs.panelRightAnchored,
}

// `panelProps` restyles or re-tags the column - here an `<aside>` on its own
// surface, wider than the default, separated from the rail by a rule.
export const PanelStyled: Story = {
  ...WithPanel,
  args: sidebarStoryArgs.panelStyled,
}

/**
 * A navigation rail: `layout="stacked"` puts each label under its icon, in a rail of one width,
 * always shown. Its items are links - `href` makes an anchor, and the current page is marked
 * `aria-current` in place of `aria-pressed`.
 */
export const NavigationRail: Story = {
  args: sidebarStoryArgs.navigationRail,
  render: (args) => (
    <Sidebar {...args} aria-label="Primary">
      <SidebarItem
        icon="home"
        label="Home"
        href="#home"
        isSelected
        aria-current="page"
        aria-pressed={undefined}
      />
      <SidebarItem icon="grid_view" label="Get started" href="#start" aria-pressed={undefined} />
      <SidebarItem
        icon="add_circle"
        label="Components"
        href="#components"
        aria-pressed={undefined}
      />
      <SidebarItem icon="inventory_2" label="Packages" href="#packages" aria-pressed={undefined} />
      <SidebarItem icon="palette" label="Styles" href="#styles" aria-pressed={undefined} />
    </Sidebar>
  ),
}

/**
 * `panel` is the second column's content, rendered in place - so it is in the server-rendered
 * markup, which a panel ported in through `hasPanel` is not. For a panel the page already knows:
 * a navigation tree beside a navigation rail.
 */
export const NavigationRailWithPanel: Story = {
  args: { layout: 'stacked', bg: 'paper' },
  render: (args) => (
    <Sidebar
      {...args}
      aria-label="Primary"
      panelProps={{ 'aria-label': 'Components', bg: 'secondary', p: 2 }}
      panel={
        <Flex flexDirection="column" gap={1}>
          <Typography variant="subtitle2" m={0}>
            Components
          </Typography>
          <Typography variant="body2" m={0}>
            Button
          </Typography>
          <Typography variant="body2" m={0}>
            Tabs
          </Typography>
        </Flex>
      }
    >
      <SidebarItem icon="home" label="Home" href="#home" aria-pressed={undefined} />
      <SidebarItem
        icon="add_circle"
        label="Components"
        href="#components"
        isSelected
        aria-current="page"
        aria-pressed={undefined}
      />
      <SidebarItem icon="palette" label="Styles" href="#styles" aria-pressed={undefined} />
    </Sidebar>
  ),
}
