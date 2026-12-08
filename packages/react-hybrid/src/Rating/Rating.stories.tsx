import type { Meta, StoryObj } from '@storybook/react-vite'
import { ratingArgTypes, ratingControls } from '@gild-ui/shared/stories/Rating'
import { Flex } from '../Flex'
import { Rating } from './Rating'

const meta: Meta<typeof Rating> = {
  title: 'Theme/Rating',
  component: Rating,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ratingControls },
  },
  argTypes: ratingArgTypes,
}

export default meta
type Story = StoryObj<typeof Rating>

export const Default: Story = { args: { defaultValue: 3 } }

export const Halves: Story = { args: { defaultValue: 2.5, precision: 0.5 } }

export const States: Story = {
  render: () => (
    <Flex flexDirection="column" gap={2}>
      <Rating value={4} readOnly />
      <Rating defaultValue={2} disabled />
      <Rating defaultValue={1} error color="error" />
      <Rating defaultValue={3} emptyLabelText="No rating" />
    </Flex>
  ),
}
