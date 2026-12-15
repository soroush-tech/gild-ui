import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { quoteCatalog } from '@gild-ui/core/catalog/entries'
import { bg, p, m, borderRadius } from '../testing/stories/storiesArgs'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Typography } from '../Typography'
import { Quote } from './Quote'

const meta: Meta = {
  title: 'Theme/Quote',
  component: storyComponent(Quote),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['bg', 'p', 'm', 'borderRadius'] },
  },
  args: exampleArgs(quoteCatalog.example),
  argTypes: { bg, p, m, borderRadius },
  // The text replaces the `children` arg, as the default slot.
  render: (args) => ({
    render: () =>
      h(Quote, { ...args, children: undefined }, () =>
        h(
          Typography,
          { variant: 'body1', color: 'secondary', m: 0 },
          () =>
            'A View with a 2px primary border on the side its text starts - for terminal readouts and markdown blockquotes.'
        )
      ),
  }),
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Rounded: Story = {
  args: { borderRadius: 'md' },
}
