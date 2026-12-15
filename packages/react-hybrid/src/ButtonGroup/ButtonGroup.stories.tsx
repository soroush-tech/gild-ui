import type { Meta, StoryObj } from '@storybook/react-vite'
import { buttonGroupArgTypes, buttonGroupControls } from '@gild-ui/shared/stories/ButtonGroup'
import { Button } from '../Button'
import { ButtonGroup } from './ButtonGroup'

const meta: Meta<typeof ButtonGroup> = {
  title: 'Theme/ButtonGroup',
  component: ButtonGroup,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: buttonGroupControls },
  },
  args: {
    'aria-label': 'Text alignment',
    children: [
      <Button key="left">Left</Button>,
      <Button key="center">Center</Button>,
      <Button key="right">Right</Button>,
    ],
  },
  argTypes: buttonGroupArgTypes,
}

export default meta
type Story = StoryObj<typeof ButtonGroup>

export const Default: Story = {}

export const Contained: Story = { args: { variant: 'contained' } }

export const Text: Story = { args: { variant: 'text' } }

export const Vertical: Story = { args: { orientation: 'vertical' } }

export const FullWidth: Story = { args: { fullWidth: true } }
