import type { Meta, StoryObj } from '@storybook/react-vite'
import { flexArgTypes, flexControls, flexDocs, flexStoryArgs } from '@gild-ui/shared/stories/Flex'
import { View } from '@gild-ui/react-core/View'
import { exampleArgs } from '../utils/test/renderExample'
import { Flex } from '@gild-ui/react-core/Flex/Flex'
import { flexCatalog } from '@gild-ui/core/catalog/entries'

const meta: Meta<typeof Flex> = {
  title: 'Theme/Flex',
  component: Flex,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: flexDocs,
    controls: { include: flexControls },
  },
  argTypes: {
    ...flexArgTypes,
    // Inherited from the element's attributes, so it isn't typed for the story - and Storybook
    // would infer its type by walking the rendered items, which aren't data.
    children: {
      control: false,
      type: { name: 'other', value: 'ReactNode' },
      description: 'The flex items.',
      table: { category: 'Content' },
    },
  },
  args: exampleArgs(flexCatalog.example),
}

export default meta
type Story = StoryObj<typeof Flex>

export const Column: Story = {
  args: { flexDirection: 'column' },
}

export const Row: Story = {
  args: { flexDirection: 'row' },
}

export const JustifyCenter: Story = {
  args: flexStoryArgs.justifyCenter,
}

export const SpaceBetween: Story = {
  args: flexStoryArgs.spaceBetween,
}

export const Wrap: Story = {
  args: flexStoryArgs.wrap,
  render: (args) => (
    <Flex {...args}>
      {Array.from({ length: 9 }, (_, i) => (
        <View key={i} p={2} bg="primary" borderRadius="sm" width="100px">
          {i + 1}
        </View>
      ))}
    </Flex>
  ),
}
