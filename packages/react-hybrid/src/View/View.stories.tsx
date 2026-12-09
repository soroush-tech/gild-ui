import type { Meta, StoryObj } from '@storybook/react-vite'
import { viewArgTypes, viewControls, viewDocs } from '@gild-ui/shared/stories/View'
import { View } from './View'

const meta: Meta<typeof View> = {
  title: 'Theme/View',
  component: View,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: viewDocs,
    controls: { include: viewControls },
  },
  argTypes: viewArgTypes,
}

export default meta
type Story = StoryObj<typeof View>

export const Default: Story = {
  args: { p: 2, bg: 'paper', borderRadius: 'md', children: 'A view' },
}

export const Positioned: Story = {
  args: { position: 'relative', height: '150px', bg: 'secondary', borderRadius: 'sm' },
  render: (args) => (
    <View {...args}>
      <View position="absolute" top="20px" left="20px" p={2} bg="primary" borderRadius="sm">
        Absolute child
      </View>
    </View>
  ),
}
