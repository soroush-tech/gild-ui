import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { viewCatalog } from '@gild-ui/core/catalog/entries'
import { viewArgTypes, viewControls, viewDocs } from '@gild-ui/shared/stories/View'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { View } from './View'

const meta: Meta = {
  title: 'Theme/View',
  component: storyComponent(View),
  tags: ['autodocs'],
  render: renderChildren(View),
  parameters: {
    layout: 'padded',
    docs: viewDocs,
    controls: { include: viewControls },
  },
  argTypes: viewArgTypes,
  args: exampleArgs(viewCatalog.example),
}

export default meta
type Story = StoryObj

export const Default: Story = {}

export const WithSpacingAndBackground: Story = {
  args: {
    p: 3,
    bg: 'secondary',
    borderRadius: 'md',
    children: 'Padded container with background',
  },
}

export const Positioned: Story = {
  args: {
    position: 'relative',
    height: '150px',
    bg: 'secondary',
    borderRadius: 'sm',
  },
  // The child replaces the `children` arg, as the default slot.
  render: (args) => ({
    render: () =>
      h(View, { ...args, children: undefined }, () =>
        h(
          View,
          {
            position: 'absolute',
            top: '20px',
            left: '20px',
            p: 2,
            bg: 'primary',
            borderRadius: 'sm',
          },
          () => 'Absolute child'
        )
      ),
  }),
}
