import type { Meta, StoryObj } from '@storybook/react-vite'
import { pressableArgTypes, pressableControls } from '@gild-ui/shared/stories/Pressable'
import { Typography } from '../Typography'
import { Pressable } from './Pressable'

const meta: Meta<typeof Pressable> = {
  title: 'Theme/Pressable',
  component: Pressable,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: pressableControls },
  },
  args: { children: 'Press me', p: 2, borderRadius: 'md' },
  argTypes: pressableArgTypes,
}

export default meta
type Story = StoryObj<typeof Pressable>

export const Default: Story = {}

export const Opacity: Story = {
  args: { feedback: 'opacity', children: 'Hold to dim' },
}

export const Highlight: Story = {
  args: { feedback: 'highlight', children: 'Hold to tint' },
}

/** Wrapping content: the surface adds the semantics of a button, not a layout. */
export const WrappingContent: Story = {
  render: (args) => (
    <Pressable {...args} feedback="highlight">
      <Typography variant="body1">Documents</Typography>
    </Pressable>
  ),
}

export const AsLink: Story = {
  args: { href: 'https://example.com', target: '_blank', children: 'Opens a new tab' },
}
