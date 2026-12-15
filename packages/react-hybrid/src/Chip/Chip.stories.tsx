import type { Meta, StoryObj } from '@storybook/react-vite'
import { chipVariantValues } from '@gild-ui/core/catalog/entries'
import { chipArgTypes, chipControls } from '@gild-ui/shared/stories/Chip'
import { Flex } from '../Flex'
import { Chip } from './Chip'

const meta: Meta<typeof Chip> = {
  title: 'Data Display/Chip',
  component: Chip,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: chipControls },
  },
  argTypes: chipArgTypes,
  args: { label: 'Chip', color: 'primary' },
}

export default meta
type Story = StoryObj<typeof Chip>

export const Default: Story = {}

export const Variants: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex flexDirection="row" gap={2} alignItems="center">
      {chipVariantValues.map((variant) => (
        <Chip key={variant} {...args} variant={variant} label={variant} />
      ))}
    </Flex>
  ),
}

export const Deletable: Story = {
  args: { deleteLabel: 'Remove', onDelete: () => {} },
}
