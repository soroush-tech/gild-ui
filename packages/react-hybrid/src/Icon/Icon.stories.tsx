import type { Meta, StoryObj } from '@storybook/react-vite'
import { iconArgTypes, iconControls } from '@gild-ui/shared/stories/Icon'
import { Flex } from '../Flex'
import { Icon } from './Icon'
import { icons, type IconName } from './icons'

const meta: Meta<typeof Icon> = {
  title: 'Theme/Icon',
  component: Icon,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { include: iconControls },
  },
  argTypes: iconArgTypes,
}

export default meta
type Story = StoryObj<typeof Icon>

export const Default: Story = { args: { name: 'hub', color: 'primary', size: 'lg' } }

export const ColorVariants: Story = {
  render: () => (
    <Flex flexDirection="row" gap={3}>
      <Icon name="hub" color="primary" size="3rem" />
      <Icon name="hub" color="secondary" size="3rem" />
      <Icon name="hub" color="initial" size="3rem" />
    </Flex>
  ),
}

export const Gallery: Story = {
  render: () => (
    <Flex flexDirection="row" flexWrap="wrap" gap={3} maxWidth="480px">
      {(Object.keys(icons) as IconName[]).map((name) => (
        <Icon key={name} name={name} />
      ))}
    </Flex>
  ),
}
