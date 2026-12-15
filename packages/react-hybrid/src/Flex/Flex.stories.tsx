import type { Meta, StoryObj } from '@storybook/react-vite'
import { flexArgTypes, flexControls, flexDocs, flexStoryArgs } from '@gild-ui/shared/stories/Flex'
import { View } from '../View'
import { Flex } from './Flex'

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
    children: {
      control: false,
      type: { name: 'other', value: 'ReactNode' },
      description: 'The flex items.',
      table: { category: 'Content' },
    },
  },
  render: (args) => (
    <Flex {...args}>
      <View p={2} bg="paper">
        One
      </View>
      <View p={2} bg="paper">
        Two
      </View>
    </Flex>
  ),
}

export default meta
type Story = StoryObj<typeof Flex>

export const Default: Story = { args: { gap: 2 } }

export const JustifyCenter: Story = { args: flexStoryArgs.justifyCenter }
