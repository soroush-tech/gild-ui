import type { Meta, StoryObj } from '@storybook/react-vite'
import { collapseArgTypes, collapseControls } from '@gild-ui/shared/stories/Collapse'
import { View } from '../View'
import { Collapse } from './Collapse'

const meta: Meta<typeof Collapse> = {
  title: 'Theme/Collapse',
  component: Collapse,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: collapseControls },
  },
  args: { isShown: true },
  argTypes: collapseArgTypes,
}

export default meta
type Story = StoryObj<typeof Collapse>

const content = (
  <View p={3} bg="paper" borderRadius="md" width="16rem">
    The content opens and closes by its height; horizontal, by its width.
  </View>
)

export const Default: Story = {
  render: (args) => <Collapse {...args}>{content}</Collapse>,
}

// Closed, it keeps a size of its own and stays shown.
export const CollapsedSize: Story = {
  args: { isShown: false, collapsedSize: 40 },
  render: (args) => <Collapse {...args}>{content}</Collapse>,
}

export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
  render: (args) => <Collapse {...args}>{content}</Collapse>,
}
