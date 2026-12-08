import type { Meta, StoryObj } from '@storybook/react-vite'
import { fabArgTypes, fabControls } from '@gild-ui/shared/stories/Fab'
import { Icon } from '../Icon'
import { Fab } from './Fab'

const meta: Meta<typeof Fab> = {
  title: 'Theme/Fab',
  component: Fab,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: fabControls },
  },
  args: { 'aria-label': 'Add', children: <Icon name="add" color="inherit" /> },
  argTypes: fabArgTypes,
}

export default meta
type Story = StoryObj<typeof Fab>

export const Circular: Story = {}

export const Extended: Story = {
  args: {
    variant: 'extended',
    startIcon: <Icon name="add" color="inherit" />,
    children: 'Create',
    'aria-label': undefined,
  },
}

export const Collapsed: Story = {
  args: { ...Extended.args, isCollapsed: true },
}
