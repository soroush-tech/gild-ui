import type { ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fabMenuArgTypes, fabMenuControls } from '@gild-ui/shared/stories/FabMenu'
import { Flex } from '../../Flex'
import { Icon } from '../../Icon'
import { FabMenuItem } from '../FabMenuItem'
import { FabMenu } from './FabMenu'

const meta: Meta<typeof FabMenu> = {
  title: 'Theme/FabMenu',
  component: FabMenu,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: fabMenuControls },
  },
  args: { 'aria-label': 'Create' },
  argTypes: {
    ...fabMenuArgTypes,
    label: {
      control: 'text',
      description: 'Makes the trigger an extended fab with this label.',
      table: { category: 'Content' },
    },
  },
}

export default meta
type Story = StoryObj<typeof FabMenu>

const add = <Icon name="add" color="inherit" />
const actions = (
  <>
    <FabMenuItem icon={add}>New document</FabMenuItem>
    <FabMenuItem icon={add}>New folder</FabMenuItem>
    <FabMenuItem icon={add}>Upload a file</FabMenuItem>
  </>
)

// Room above the trigger, as a corner of a page has: the actions stack upward.
const Corner = ({ children }: { children: ReactNode }) => (
  <Flex
    flexDirection="row"
    justifyContent="flex-end"
    alignItems="flex-end"
    width="22rem"
    minHeight="16rem"
  >
    {children}
  </Flex>
)

export const Default: Story = {
  render: (args) => (
    <Corner>
      <FabMenu {...args}>{actions}</FabMenu>
    </Corner>
  ),
}

export const Extended: Story = {
  args: { label: 'Create', 'aria-label': undefined },
  render: (args) => (
    <Corner>
      <FabMenu {...args}>{actions}</FabMenu>
    </Corner>
  ),
}

export const Down: Story = {
  args: { direction: 'down', align: 'start' },
  render: (args) => (
    <Flex flexDirection="row" alignItems="flex-start" width="22rem" minHeight="16rem">
      <FabMenu {...args}>{actions}</FabMenu>
    </Flex>
  ),
}

export const Row: Story = {
  args: { direction: 'left' },
  render: (args) => (
    <Flex flexDirection="row" justifyContent="flex-end" width="40rem">
      <FabMenu {...args}>{actions}</FabMenu>
    </Flex>
  ),
}

export const Colors: Story = {
  args: { defaultOpen: true },
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Corner>
      <FabMenu {...args}>
        <FabMenuItem icon={add}>Secondary</FabMenuItem>
        <FabMenuItem icon={add} color="success">
          Success
        </FabMenuItem>
        <FabMenuItem icon={add} color="error">
          Error
        </FabMenuItem>
        <FabMenuItem icon={add} disabled>
          Off
        </FabMenuItem>
      </FabMenu>
    </Corner>
  ),
}
