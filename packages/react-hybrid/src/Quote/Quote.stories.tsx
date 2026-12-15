import type { Meta, StoryObj } from '@storybook/react-vite'
import { bg, borderRadius, m, p } from '@gild-ui/shared/stories/storiesArgs'
import { Typography } from '../Typography'
import { Quote } from './Quote'

const meta: Meta<typeof Quote> = {
  title: 'Theme/Quote',
  component: Quote,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['bg', 'p', 'm', 'borderRadius'] },
  },
  args: { p: 2 },
  argTypes: { bg, p, m, borderRadius },
  render: (args) => (
    <Quote {...args}>
      <Typography variant="body1" color="secondary">
        A View with a 2px primary border on the side its text starts - for terminal readouts and
        markdown blockquotes.
      </Typography>
    </Quote>
  ),
}

export default meta
type Story = StoryObj<typeof Quote>

export const Default: Story = {}

export const Rounded: Story = {
  args: { borderRadius: 'md', bg: 'paper' },
}
