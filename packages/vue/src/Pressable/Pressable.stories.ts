import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { pressableCatalog } from '@gild-ui/core/catalog/entries'
import { pressableArgTypes, pressableControls } from '@gild-ui/shared/stories/Pressable'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { Typography } from '../Typography'
import { Pressable } from './Pressable'

const meta: Meta = {
  title: 'Theme/Pressable',
  component: storyComponent(Pressable),
  tags: ['autodocs'],
  render: renderChildren(Pressable),
  parameters: {
    layout: 'padded',
    controls: { include: pressableControls },
  },
  args: exampleArgs(pressableCatalog.example),
  argTypes: pressableArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const Opacity: Story = {
  args: { feedback: 'opacity', children: 'Hold to dim' },
}

export const Highlight: Story = {
  args: { feedback: 'highlight', children: 'Hold to tint', p: 2, borderRadius: 'md' },
}

/** Wrapping arbitrary content: the surface adds semantics, not layout. */
export const WrappingContent: Story = {
  render: () => ({
    render: () =>
      h(Pressable, { feedback: 'highlight', p: 2, borderRadius: 'md', width: '16rem' }, () =>
        h(Flex, { flexDirection: 'row', alignItems: 'center', gap: 2, width: '100%' }, () => [
          h(Icon, { name: 'folder', size: '1.25rem', color: 'inherit' }),
          h(Typography, { as: 'span', variant: 'inherit', m: 0 }, () => 'Documents'),
        ])
      ),
  }),
}
