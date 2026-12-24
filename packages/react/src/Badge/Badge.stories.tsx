import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Flex } from '@gild-ui/react-core/Flex'
import { Icon } from '../Icon'
import { Avatar } from '../Avatar'
import { exampleArgs } from '../utils/test/renderExample'
import { buttonColorTokens } from '../utils/test/storiesOptions'
import { badgeCatalog } from '@gild-ui/core/catalog/entries'
import { badgeArgTypes, badgeControls } from '@gild-ui/shared/stories/Badge'
import { Badge } from './Badge'

const meta: Meta<typeof Badge> = {
  title: 'Theme/Badge',
  component: Badge,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: badgeControls },
  },
  args: exampleArgs(badgeCatalog.example),
  argTypes: badgeArgTypes,
}

export default meta
type Story = StoryObj<typeof Badge>

const inbox = <Icon name="star" size="lg" color="inherit" />

export const Default: Story = {
  render: (args) => <Badge {...args}>{inbox}</Badge>,
}

export const Dot: Story = {
  args: { variant: 'dot', badgeContent: undefined },
  render: (args) => <Badge {...args}>{inbox}</Badge>,
}

export const Colors: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex flexDirection="row" gap={3} alignItems="center">
      {buttonColorTokens.map((color) => (
        <Badge key={color} {...args} color={color}>
          {inbox}
        </Badge>
      ))}
    </Flex>
  ),
}

export const Corners: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex flexDirection="row" gap={3} alignItems="center">
      {(['top', 'bottom'] as const).flatMap((vertical) =>
        (['start', 'end'] as const).map((horizontal) => (
          <Badge
            key={`${vertical}-${horizontal}`}
            {...args}
            anchorOrigin={{ vertical, horizontal }}
          >
            {inbox}
          </Badge>
        ))
      )}
    </Flex>
  ),
}

export const OnACircle: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Badge {...args} overlap="circular">
      <Avatar>M</Avatar>
    </Badge>
  ),
}

export const Counts: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex flexDirection="row" gap={3} alignItems="center">
      {[0, 7, 99, 100, 1000].map((count) => (
        <Badge key={count} {...args} badgeContent={count} shouldShowZero>
          {inbox}
        </Badge>
      ))}
    </Flex>
  ),
}

// A screen reader hears the label with the button: "Inbox, 4 unread".
export const WithALabel: Story = {
  args: { badgeLabel: '4 unread' },
  render: (args) => (
    <Badge {...args}>
      <Button variant="outlined" size="sm">
        Inbox
      </Button>
    </Badge>
  ),
}
