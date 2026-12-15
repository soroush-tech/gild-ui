import type { Meta, StoryObj } from '@storybook/react-vite'
import { iconArgTypes, iconControls } from '@gild-ui/shared/stories/Icon'
import { exampleArgs } from '../utils/test/renderExample'
import { Icon } from './Icon'
import { iconCatalog } from '@gild-ui/core/catalog/entries'
import { icons } from './icons'

const iconNames = Object.keys(icons)

const meta: Meta<typeof Icon> = {
  title: 'Theme/Icon',
  component: Icon,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { include: iconControls },
  },
  args: exampleArgs(iconCatalog.example),
  argTypes: iconArgTypes,
}

export default meta
type Story = StoryObj<typeof Icon>

export const Default: Story = {}

export const ColorVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '24px' }}>
      <Icon name="hub" color="primary" size="3rem" />
      <Icon name="hub" color="secondary" size="3rem" />
      <Icon name="hub" color="initial" size="3rem" />
    </div>
  ),
}

export const Gallery: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', maxWidth: '480px' }}>
      {iconNames.map((name) => (
        <Icon key={name} name={name as keyof typeof icons} color="primary" size="2rem" />
      ))}
    </div>
  ),
}
