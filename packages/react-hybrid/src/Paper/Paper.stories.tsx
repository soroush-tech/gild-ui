import type { Meta, StoryObj } from '@storybook/react-vite'
import { paperArgTypes, paperControls, paperDefaultArgs } from '@gild-ui/shared/stories/Paper'
import { Flex } from '../Flex'
import { Paper } from './Paper'

const meta: Meta<typeof Paper> = {
  title: 'Theme/Paper',
  component: Paper,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: paperControls },
  },
  argTypes: paperArgTypes,
}

export default meta
type Story = StoryObj<typeof Paper>

export const Default: Story = { args: paperDefaultArgs }

export const Elevations: Story = {
  render: () => (
    <Flex flexDirection="row" gap={3}>
      {([0, 1, 3, 8, 24] as const).map((elevation) => (
        <Paper key={elevation} elevation={elevation} width="96px" height="96px">
          {elevation}
        </Paper>
      ))}
    </Flex>
  ),
}
