import type { Meta, StoryObj } from '@storybook/react-vite'
import { View } from '@gild-ui/react-core/View/View'
import { viewCatalog } from '@gild-ui/core/catalog/entries'
import { viewArgTypes, viewControls, viewDocs } from '@gild-ui/shared/stories/View'
import { exampleArgs } from '../utils/test/renderExample'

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
  args: exampleArgs(viewCatalog.example),
}

export default meta
type Story = StoryObj<typeof View>

export const Default: Story = {}

export const WithSpacingAndBackground: Story = {
  args: {
    p: 3,
    bg: 'secondary',
    borderRadius: 'md',
    children: 'Padded container with background',
  },
}

export const Positioned: Story = {
  args: {
    position: 'relative',
    height: '150px',
    bg: 'secondary',
    borderRadius: 'sm',
  },
  render: (args) => (
    <View {...args}>
      <View position="absolute" top="20px" left="20px" p={2} bg="primary" borderRadius="sm">
        Absolute child
      </View>
    </View>
  ),
}
