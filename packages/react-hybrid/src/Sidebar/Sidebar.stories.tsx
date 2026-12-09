import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { sidebarArgTypes, sidebarControls, sidebarStoryArgs } from '@gild-ui/shared/stories/Sidebar'
import { Typography } from '../Typography'
import { Sidebar } from './Sidebar'
import { SidebarItem } from './SidebarItem'

const meta: Meta<typeof Sidebar> = {
  title: 'Theme/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: sidebarControls },
  },
  args: { 'aria-label': 'Primary' },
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

export const Open: Story = { args: { isOpen: true } }

// A right-anchored rail: open labels render to the left of their icons.
export const RightAnchored: Story = { args: { anchor: 'right', isOpen: true } }

export const NavigationRail: Story = { args: sidebarStoryArgs.navigationRail }

type SidebarArgs = Partial<ComponentProps<typeof Sidebar>>

const PANELS = [
  { id: 'directory', icon: 'folder', label: 'Directory', lines: ['README.md', 'notes.md'] },
  { id: 'gists', icon: 'history', label: 'Gist history', lines: ['snippet.ts', 'scratch.md'] },
  { id: 'drafts', icon: 'edit_note', label: 'Drafts', lines: ['Untitled', 'Release post'] },
] as const

// The selection is the app's: the rail only decides where the selected item's children are shown.
const PanelDemo = (args: SidebarArgs) => {
  const [selected, setSelected] = useState<string | null>('directory')
  return (
    <Sidebar {...args} aria-label={args['aria-label'] ?? 'Editor panels'} hasPanel>
      {PANELS.map(({ id, icon, label, lines }) => (
        <SidebarItem
          key={id}
          icon={icon}
          label={label}
          isSelected={selected === id}
          onSelect={() => setSelected(selected === id ? null : id)}
        >
          {lines.map((line) => (
            <Typography key={line} p={2}>
              {line}
            </Typography>
          ))}
        </SidebarItem>
      ))}
    </Sidebar>
  )
}

export const WithPanel: Story = {
  args: sidebarStoryArgs.panelOpenRail,
  render: (args) => <PanelDemo {...args} />,
}
