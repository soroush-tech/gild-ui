import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { sidebarArgTypes, sidebarControls, sidebarStoryArgs } from '@gild-ui/shared/stories/Sidebar'
import { Button } from '../Button'
import { Flex } from '../Flex'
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

// The page's content beside a sidebar follows its rail: a button opens the rail, and the content moves.
const PushDemo = (args: SidebarArgs) => {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Flex flexDirection="column" gap={2}>
      <Button onClick={() => setIsOpen(!isOpen)}>Toggle</Button>
      <Flex data-testid="shell" flexDirection="row" width="40rem" height="12rem">
        <Sidebar {...args} aria-label="Primary" isOpen={isOpen}>
          <SidebarItem icon="folder" label="Directory" isSelected />
          <SidebarItem icon="history" label="Gist history" />
        </Sidebar>
        <Flex data-testid="content" flexGrow={1} bg="paper" p={2}>
          Content
        </Flex>
      </Flex>
    </Flex>
  )
}

/**
 * Opens the rail; in a browser the move is paused midway and measured: the root's rail column is the
 * only thing that moves, the rail is as wide as the column, and the content beside it starts where the
 * rail ends - from the left, or from the right in a right-to-left page.
 */
export const PushesContent: Story = {
  render: (args) => <PushDemo {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const nav = canvas.getByRole('navigation', { name: 'Primary' })
    const rail = nav.firstElementChild!
    const isRtl = getComputedStyle(nav).direction === 'rtl'
    const shell = canvas.getByTestId('shell').getBoundingClientRect()
    // The rail's width, and the content's start edge and width, against the shell's start edge.
    const geometry = () => {
      const main = canvas.getByTestId('content').getBoundingClientRect()
      return {
        rail: rail.getBoundingClientRect().width,
        start: isRtl ? shell.right - main.right : main.left - shell.left,
        width: main.width,
      }
    }
    const collapsed = 56 // 3.5rem
    const expanded = 224 // 14rem
    await expect(geometry()).toEqual({ rail: collapsed, start: collapsed, width: 640 - collapsed })
    await userEvent.click(canvas.getByRole('button', { name: 'Toggle' }))
    await waitFor(() => expect(nav.getAnimations()).toHaveLength(1))
    const moves = nav.getAnimations()
    await expect(moves.map((move) => (move as CSSTransition).transitionProperty)).toEqual([
      'grid-template-columns',
    ])
    // Nothing inside the rail moves a width.
    await expect(
      rail
        .getAnimations({ subtree: true })
        .filter((move) =>
          /width|left|right|margin|padding/.test((move as CSSTransition).transitionProperty)
        )
    ).toEqual([])
    moves[0].pause()
    moves[0].currentTime = 100
    const progress = moves[0].effect!.getComputedTiming().progress!
    await expect(progress).toBeGreaterThan(0)
    await expect(progress).toBeLessThan(1)
    const open = collapsed + (expanded - collapsed) * progress
    const midway = geometry()
    await expect(Math.abs(midway.rail - open)).toBeLessThan(1)
    await expect(Math.abs(midway.start - open)).toBeLessThan(1)
    await expect(Math.abs(midway.width - (640 - open))).toBeLessThan(1)
    moves[0].finish()
    await expect(geometry()).toEqual({ rail: expanded, start: expanded, width: 640 - expanded })
  },
}

export const PushesContentRightToLeft: Story = { ...PushesContent, globals: { direction: 'rtl' } }
