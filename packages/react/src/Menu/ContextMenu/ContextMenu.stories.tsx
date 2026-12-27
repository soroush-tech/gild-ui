import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flex } from '@gild-ui/react-core/Flex'
import type { MenuItemData } from '../MenuItems'
import { Typography } from '@gild-ui/react-core/Typography'
import { exampleArgs } from '#src/utils/test/renderExample'
import { contextMenuCatalog } from '@gild-ui/core/catalog/entries'
import {
  contextMenuArgs,
  contextMenuArgTypes,
  contextMenuControls,
} from '@gild-ui/shared/stories/Menu'
import { ContextMenu } from './ContextMenu'

const meta: Meta<typeof ContextMenu> = {
  title: 'Theme/Menu/ContextMenu',
  component: ContextMenu,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: contextMenuControls },
  },
  args: { ...exampleArgs(contextMenuCatalog.example), ...contextMenuArgs },
  argTypes: contextMenuArgTypes,
}

export default meta
type Story = StoryObj<typeof ContextMenu>

const canvas = (
  <Flex
    tabIndex={0}
    alignItems="center"
    justifyContent="center"
    height="12rem"
    borderWidth="thin"
    borderStyle="dashed"
    borderColor="light"
    borderRadius="sm"
  >
    <Typography variant="body2">Right-click here, or focus and press Shift+F10</Typography>
  </Flex>
)

export const Default: Story = {
  render: (args) => <ContextMenu {...args} target={canvas} />,
}

const items: MenuItemData[] = [
  { value: 'rename', label: 'Rename...', shortcut: 'F2' },
  { value: 'duplicate', label: 'Duplicate', shortcut: 'Control+D' },
  { type: 'divider' },
  {
    label: 'Move to',
    submenu: [
      { value: 'page-1', label: 'Page 1' },
      { value: 'page-2', label: 'Page 2' },
    ],
  },
  { label: 'Share', submenu: [], emptyLabel: 'Coming soon' },
]

function FromData(args: Story['args']) {
  const [last, setLast] = useState<string>('nothing yet')
  return (
    <>
      <Typography variant="caption" mb={1}>
        Chosen: {last}
      </Typography>
      <ContextMenu
        {...args}
        target={canvas}
        items={items}
        onSelect={(value) => setLast(String(value))}
      />
    </>
  )
}

// No target: the app opens it at a point, from a hit test, a shortcut or a button.
function OpenedFromCodeDemo(args: Story['args']) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Flex gap={1} alignItems="center">
      <button type="button" onClick={() => setIsOpen(true)}>
        Open at 240, 160
      </button>
      <ContextMenu
        {...args}
        isOpen={isOpen}
        anchorPosition={{ top: 160, left: 240 }}
        onClose={() => setIsOpen(false)}
        onSelect={() => setIsOpen(false)}
        aria-label="Canvas"
        items={[
          { value: 'paste', label: 'Paste' },
          { value: 'select-all', label: 'Select all' },
        ]}
      />
    </Flex>
  )
}

export const OpenedFromCode: Story = {
  render: (args) => <OpenedFromCodeDemo {...args} />,
}

export const RowsFromData: Story = {
  render: (args) => <FromData {...args} />,
}
