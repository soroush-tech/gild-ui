import type { Meta, StoryObj } from '@storybook/react-vite'
import { badgeArgTypes, badgeControls } from '@gild-ui/shared/stories/Badge'
import { Avatar } from '../Avatar'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { Badge } from './Badge'

const meta: Meta<typeof Badge> = {
  title: 'Theme/Badge',
  component: Badge,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: badgeControls },
  },
  args: { badgeContent: 4, badgeLabel: '4 new' },
  argTypes: badgeArgTypes,
}

export default meta
type Story = StoryObj<typeof Badge>

const star = <Icon name="star" size="lg" />

export const Default: Story = { render: (args) => <Badge {...args}>{star}</Badge> }

export const Dot: Story = {
  args: { variant: 'dot', badgeContent: undefined },
  render: (args) => <Badge {...args}>{star}</Badge>,
}

export const OnACircle: Story = {
  render: (args) => (
    <Flex flexDirection="row" gap={4}>
      <Badge {...args} overlap="circular">
        <Avatar>AN</Avatar>
      </Badge>
      <Badge {...args} overlap="circular" anchorOrigin={{ vertical: 'bottom', horizontal: 'end' }}>
        <Avatar>BO</Avatar>
      </Badge>
    </Flex>
  ),
}
