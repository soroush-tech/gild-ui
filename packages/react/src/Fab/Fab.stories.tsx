import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Flex } from '@gild-ui/react-core/Flex'
import { Icon } from '../Icon'
import { Menu } from '../Menu'
import { MenuItem } from '../MenuItem'
import { View } from '@gild-ui/react-core/View'
import { exampleArgs } from '../utils/test/renderExample'
import { buttonColorTokens, textInputSizeTokens } from '../utils/test/storiesOptions'
import { fabCatalog } from '@gild-ui/core/catalog/entries'
import { fabArgTypes, fabControls } from '@gild-ui/shared/stories/Fab'
import { Fab, type FabProps } from './Fab'

const meta: Meta<typeof Fab> = {
  title: 'Theme/Fab',
  component: Fab,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: fabControls },
  },
  args: exampleArgs(fabCatalog.example),
  argTypes: fabArgTypes,
}

export default meta
type Story = StoryObj<typeof Fab>

const add = <Icon name="add" size="1.25em" color="inherit" />

export const Default: Story = {
  render: (args) => <Fab {...args}>{add}</Fab>,
}

export const Extended: Story = {
  args: { variant: 'extended', 'aria-label': undefined },
  render: (args) => (
    <Fab {...args} startIcon={add}>
      Create
    </Fab>
  ),
}

function CollapsingDemo(args: Readonly<FabProps>) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  return (
    <Flex flexDirection="column" gap={2} alignItems="flex-start">
      <Fab {...args} isCollapsed={isCollapsed} startIcon={add}>
        Create
      </Fab>
      <Button variant="outlined" onClick={() => setIsCollapsed((current) => !current)}>
        {isCollapsed ? 'Extend' : 'Collapse'}
      </Button>
    </Flex>
  )
}

// Collapsed while a page is scrolled, extended again at the top: the app decides when.
export const Collapsing: Story = {
  args: { variant: 'extended', 'aria-label': undefined },
  render: (args) => <CollapsingDemo {...args} />,
}

export const Sizes: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex flexDirection="row" gap={2} alignItems="center">
      {textInputSizeTokens.map((size) => (
        <Fab key={size} {...args} size={size} aria-label={`Add, ${size}`}>
          {add}
        </Fab>
      ))}
    </Flex>
  ),
}

export const Colors: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex flexDirection="row" gap={2} alignItems="center">
      {buttonColorTokens.map((color) => (
        <Fab key={color} {...args} color={color} aria-label={`Add, ${color}`}>
          {add}
        </Fab>
      ))}
    </Flex>
  ),
}

// A fab is the trigger of a `Menu`: it names the menu, opens it on Enter, Space and a click, and the
// list lines up with its end edge, flipping above it where the window has no room below.
export const WithAMenu: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex
      flexDirection="row"
      justifyContent="flex-end"
      alignItems="flex-start"
      width="20rem"
      minHeight="16rem"
    >
      <Menu
        align="end"
        aria-label="Create"
        trigger={
          <Fab {...args} aria-label="Create">
            {add}
          </Fab>
        }
      >
        <MenuItem value="document">New document</MenuItem>
        <MenuItem value="folder">New folder</MenuItem>
        <MenuItem value="upload">Upload a file</MenuItem>
      </Menu>
    </Flex>
  ),
}

export const ExtendedWithAMenu: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex
      flexDirection="row"
      justifyContent="flex-end"
      alignItems="flex-start"
      width="20rem"
      minHeight="16rem"
    >
      <Menu
        align="end"
        trigger={
          <Fab {...args} aria-label={undefined} variant="extended" startIcon={add}>
            Create
          </Fab>
        }
      >
        <MenuItem value="document">New document</MenuItem>
        <MenuItem value="folder">New folder</MenuItem>
        <MenuItem value="upload">Upload a file</MenuItem>
      </Menu>
    </Flex>
  ),
}

// The label stays on one line and is cut where the container ends.
export const ExtendedLongLabel: Story = {
  parameters: { controls: { include: [] } },
  // Its label is its name: the catalog's `aria-label` is for a Fab of an icon alone.
  args: { 'aria-label': undefined },
  render: (args) => (
    <View width="12rem">
      <Fab {...args} variant="extended" startIcon={<Icon name="add" color="inherit" />}>
        A label that is far too long for its container
      </Fab>
    </View>
  ),
}

// Margin and padding are theme space keys.
export const Spacing: Story = {
  parameters: { controls: { include: [] } },
  // Its label is its name: the catalog's `aria-label` is for a Fab of an icon alone.
  args: { 'aria-label': undefined },
  render: (args) => (
    <Fab {...args} variant="extended" m={3} px={5} startIcon={<Icon name="add" color="inherit" />}>
      Create
    </Fab>
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => <Fab {...args}>{add}</Fab>,
}
