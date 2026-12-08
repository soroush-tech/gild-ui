import type { Meta, StoryObj } from '@storybook/react-vite'
import { buttonArgTypes, buttonControls } from '@gild-ui/shared/stories/Button'
import { Flex } from '../Flex'
import { Button } from './Button'

const meta: Meta<typeof Button> = {
  title: 'Theme/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: buttonControls },
  },
  args: { children: 'Action' },
  argTypes: {
    children: {
      control: 'text',
      description: 'Button label text.',
      table: { category: 'Content' },
    },
    ...buttonArgTypes,
  },
}

export default meta
type Story = StoryObj<typeof Button>

export const Default: Story = {}

export const Variants: Story = {
  render: () => (
    <Flex flexDirection="row" gap={2} flexWrap="wrap">
      <Button variant="contained">Contained</Button>
      <Button variant="outlined">Outlined</Button>
      <Button variant="text">Text</Button>
    </Flex>
  ),
}

export const Shapes: Story = {
  render: () => (
    <Flex flexDirection="row" gap={2}>
      <Button shape="square">Square</Button>
      <Button shape="rounded">Rounded</Button>
      <Button shape="pill">Pill</Button>
    </Flex>
  ),
}

export const Loading: Story = {
  render: () => (
    <Flex flexDirection="row" gap={2}>
      <Button loading>Saving</Button>
      <Button loading loadingPosition="start" variant="outlined">
        Saving
      </Button>
    </Flex>
  ),
}

export const AsLink: Story = {
  args: { href: 'https://example.com', target: '_blank', children: 'Opens a new tab' },
}
