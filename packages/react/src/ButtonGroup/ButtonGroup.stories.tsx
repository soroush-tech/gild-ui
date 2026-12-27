import type { Meta, StoryObj } from '@storybook/react-vite'
import { borderRadiiTokens } from '../utils/test/storiesOptions'
import { Flex } from '@gild-ui/react-core/Flex'
import { Button } from '../Button'
import { exampleArgs } from '../utils/test/renderExample'
import { ButtonGroup } from './ButtonGroup'
import { buttonGroupCatalog } from '@gild-ui/core/catalog/entries'
import { buttonGroupArgTypes, buttonGroupControls } from '@gild-ui/shared/stories/ButtonGroup'

const meta: Meta<typeof ButtonGroup> = {
  title: 'Theme/ButtonGroup',
  component: ButtonGroup,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: buttonGroupControls },
  },
  args: exampleArgs(buttonGroupCatalog.example),
  argTypes: buttonGroupArgTypes,
}

export default meta
type Story = StoryObj<typeof ButtonGroup>

// ButtonGroup accepts multiple children directly - no fragment wrapper needed.
const buttons = [
  <Button key="one">One</Button>,
  <Button key="two">Two</Button>,
  <Button key="three">Three</Button>,
]

export const Default: Story = {
  render: (args) => <ButtonGroup {...args}>{buttons}</ButtonGroup>,
}

export const Variants: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3} alignItems="center">
      {(['contained', 'outlined', 'text'] as const).map((variant) => (
        <ButtonGroup key={variant} variant={variant} aria-label={`${variant} button group`}>
          {buttons}
        </ButtonGroup>
      ))}
    </Flex>
  ),
}

export const SizesAndColors: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3} alignItems="center">
      <ButtonGroup size="sm" aria-label="Small button group">
        {buttons}
      </ButtonGroup>
      <ButtonGroup color="secondary" aria-label="Medium-sized button group">
        {buttons}
      </ButtonGroup>
      <ButtonGroup size="lg" aria-label="Large button group">
        {buttons}
      </ButtonGroup>
    </Flex>
  ),
}

export const Radii: Story = {
  render: () => (
    <Flex flexDirection="column" gap={3} alignItems="center">
      {borderRadiiTokens.map((radius) => (
        <ButtonGroup
          key={radius}
          borderRadius={radius}
          aria-label={`${radius} radius button group`}
        >
          {buttons}
        </ButtonGroup>
      ))}
    </Flex>
  ),
}

export const Vertical: Story = {
  render: () => (
    <ButtonGroup orientation="vertical" aria-label="Vertical button group">
      {buttons}
    </ButtonGroup>
  ),
}

export const FullWidth: Story = {
  render: () => (
    <ButtonGroup fullWidth aria-label="Full-width button group">
      {buttons}
    </ButtonGroup>
  ),
}
