import type { Meta, StoryObj } from '@storybook/react-vite'
import { cardArgTypes, cardControls } from '@gild-ui/shared/stories/Card'
import { Flex } from '../Flex'
import { Card } from './Card'

const meta: Meta<typeof Card> = {
  title: 'Theme/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: cardControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Additional content rendered below the caption.',
      table: { category: 'Content' },
    },
    ...cardArgTypes,
  },
}

export default meta
type Story = StoryObj<typeof Card>

export const Default: Story = {
  args: { icon: 'code', title: 'Card', caption: 'A surface with a title and a caption.' },
}

export const Variants: Story = {
  render: () => (
    <Flex flexDirection="row" gap={3}>
      {(['paper', 'bracketBox', 'interactive'] as const).map((variant) => (
        <Card key={variant} variant={variant} p={3} title={variant} caption="A variant." />
      ))}
    </Flex>
  ),
}
