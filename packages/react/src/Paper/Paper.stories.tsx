import type { Meta, StoryObj } from '@storybook/react-vite'
import { paperArgTypes, paperControls, paperDefaultArgs } from '@gild-ui/shared/stories/Paper'
import { Flex } from '@gild-ui/react-core/Flex'
import { Typography } from '@gild-ui/react-core/Typography'
import { Paper } from './Paper'

const meta: Meta<typeof Paper> = {
  title: 'Theme/Paper',
  component: Paper,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: paperControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Content rendered inside the surface.',
      table: { category: 'Content' },
    },
    ...paperArgTypes,
  },
}

export default meta
type Story = StoryObj<typeof Paper>

export const Default: Story = {
  args: paperDefaultArgs,
}

export const Elevations: Story = {
  render: () => (
    <Flex flexDirection="row" flexWrap="wrap" gap={3}>
      {([0, 1, 2, 4, 8, 16, 24] as const).map((n) => (
        <Paper key={n} elevation={n} p={3} width="120px">
          <Typography variant="caption" color="secondary" m={0}>
            elevation
          </Typography>
          <Typography variant="body2" m={0}>
            {n}
          </Typography>
        </Paper>
      ))}
    </Flex>
  ),
}

export const BackgroundTokens: Story = {
  render: () => (
    <Flex flexDirection="row" flexWrap="wrap" gap={3}>
      {(['paper', 'primary', 'secondary', 'modal'] as const).map((bg) => (
        <Paper key={bg} bg={bg} elevation={2} p={3} width="140px">
          <Typography variant="caption" color="secondary" m={0}>
            bg
          </Typography>
          <Typography variant="body2" m={0}>
            {bg}
          </Typography>
        </Paper>
      ))}
    </Flex>
  ),
}

export const AspectRatio: Story = {
  render: () => (
    <Flex flexDirection="row" flexWrap="wrap" gap={3}>
      {(['1', '4/3', '16/9'] as const).map((ratio) => (
        <Paper key={ratio} elevation={2} aspectRatio={ratio} width="160px">
          <Flex height="100%" alignItems="center" justifyContent="center">
            <Typography variant="caption" color="secondary" m={0}>
              {ratio}
            </Typography>
          </Flex>
        </Paper>
      ))}
    </Flex>
  ),
}

export const Composed: Story = {
  render: () => (
    <Paper elevation={3} p={4} width="320px">
      <Flex flexDirection="column" gap={2}>
        <Typography variant="h5" m={0}>
          Card Title
        </Typography>
        <Typography variant="body2" color="secondary" m={0}>
          Compose Flex or Grid inside Paper for layout. Paper intentionally has no flex or grid
          props.
        </Typography>
      </Flex>
    </Paper>
  ),
}
