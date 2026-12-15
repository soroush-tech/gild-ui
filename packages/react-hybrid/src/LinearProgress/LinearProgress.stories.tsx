import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  linearProgressArgTypes,
  linearProgressControls,
  linearProgressStoryArgs,
} from '@gild-ui/shared/stories/LinearProgress'
import { LinearProgress } from './LinearProgress'

const meta: Meta<typeof LinearProgress> = {
  title: 'Theme/LinearProgress',
  component: LinearProgress,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: linearProgressControls },
  },
  argTypes: linearProgressArgTypes,
}

export default meta
type Story = StoryObj<typeof LinearProgress>

export const Default: Story = { args: linearProgressStoryArgs.default }
export const Determinate: Story = { args: linearProgressStoryArgs.determinate }
export const Buffer: Story = { args: linearProgressStoryArgs.buffer }
export const Query: Story = { args: linearProgressStoryArgs.query }
