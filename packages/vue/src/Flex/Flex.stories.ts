import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { flexCatalog } from '@gild-ui/core/catalog/entries'
import { flexArgTypes, flexControls, flexDocs, flexStoryArgs } from '@gild-ui/shared/stories/Flex'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { View } from '../View'
import { Flex } from './Flex'

const meta: Meta = {
  title: 'Theme/Flex',
  component: storyComponent(Flex),
  tags: ['autodocs'],
  render: renderChildren(Flex),
  parameters: {
    layout: 'padded',
    docs: flexDocs,
    controls: { include: flexControls },
  },
  argTypes: {
    ...flexArgTypes,
    // The default slot, so it isn't typed for the story - and Storybook would infer its type by
    // walking the rendered items, which aren't data.
    children: {
      control: false,
      type: { name: 'other', value: 'VNode[]' },
      description: 'The flex items - the default slot.',
      table: { category: 'Content' },
    },
  },
  args: exampleArgs(flexCatalog.example),
}

export default meta
type Story = StoryObj

export const Column: Story = {
  args: { flexDirection: 'column' },
}

export const Row: Story = {
  args: { flexDirection: 'row' },
}

export const JustifyCenter: Story = {
  args: flexStoryArgs.justifyCenter,
}

export const SpaceBetween: Story = {
  args: flexStoryArgs.spaceBetween,
}

export const Wrap: Story = {
  args: flexStoryArgs.wrap,
  // The items replace the `children` arg, as the default slot.
  render: (args) => ({
    render: () =>
      h(Flex, { ...args, children: undefined }, () =>
        Array.from({ length: 9 }, (_, i) =>
          h(View, { key: i, p: 2, bg: 'primary', borderRadius: 'sm', width: '100px' }, () =>
            String(i + 1)
          )
        )
      ),
  }),
}
