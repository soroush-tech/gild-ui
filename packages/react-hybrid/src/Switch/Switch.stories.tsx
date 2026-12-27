import type { Meta, StoryObj } from '@storybook/react-vite'
import { switchArgTypes, switchControls } from '@gild-ui/shared/stories/Switch'
import { m } from '@gild-ui/shared/stories/storiesArgs'
import { Flex } from '../Flex'
import { Switch } from './Switch'

const meta: Meta<typeof Switch> = {
  title: 'Theme/Switch',
  component: Switch,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: switchControls },
  },
  argTypes: {
    ...switchArgTypes,
    children: {
      control: 'text',
      description: 'Label text rendered next to the switch.',
      table: { category: 'Content' },
    },
    m,
  },
}

export default meta
type Story = StoryObj<typeof Switch>

export const Default: Story = { args: { children: 'Wi-Fi' } }

export const Variants: Story = {
  render: () => (
    <Flex flexDirection="column" gap={2}>
      <Switch defaultChecked color="primary">
        Outside
      </Switch>
      <Switch defaultChecked color="primary" marked>
        Outside, marked
      </Switch>
      <Switch defaultChecked color="success" variant="inside">
        Inside
      </Switch>
      <Switch color="success" variant="inside" marked>
        Inside, marked
      </Switch>
      <Switch defaultChecked color="primary" shape="rounded">
        Outside, rounded
      </Switch>
      <Switch defaultChecked color="success" variant="inside" shape="rounded">
        Inside, rounded
      </Switch>
      <Switch color="success" variant="inside" shape="rounded" marked>
        Inside, rounded, marked
      </Switch>
    </Flex>
  ),
}
