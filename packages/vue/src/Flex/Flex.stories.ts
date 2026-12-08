import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { flexCatalog } from '@gild-ui/core/catalog/entries'
import { gap, maxHeight, maxWidth, minHeight, minWidth } from '../testing/stories/storiesArgs'
import {
  flexAlignContentTokens,
  flexAlignItemsTokens,
  flexDirectionTokens,
  flexJustifyContentTokens,
  flexWrapTokens,
} from '../testing/stories/storiesOptions'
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
    docs: {
      description: {
        component:
          'Extends [`View`](../View). Renders as a `<div>` with `display: flex` and `flex-direction: column` by default. All `View` props are inherited.',
      },
    },
    controls: {
      include: [
        'flexDirection',
        'justifyContent',
        'alignItems',
        'flexWrap',
        'alignContent',
        'gap',
        'p',
        'm',
        'width',
        'height',
        'minWidth',
        'minHeight',
        'maxWidth',
        'maxHeight',
        'border',
        'borderWidth',
        'borderStyle',
        'borderColor',
        'borderRadius',
        'opacity',
        'bg',
        'position',
      ],
    },
  },
  argTypes: {
    alignContent: {
      control: { type: 'select' },
      options: flexAlignContentTokens,
      description: "How wrapped lines share the cross axis's free space - only with `flexWrap`.",
      table: { category: 'Layout', defaultValue: { summary: 'normal' } },
    },
    flexDirection: {
      control: { type: 'select' },
      options: flexDirectionTokens,
      description: 'CSS flex-direction.',
      table: {
        category: 'Layout',
        type: { summary: 'string' },
        defaultValue: { summary: 'column' },
      },
    },
    justifyContent: {
      control: { type: 'select' },
      options: flexJustifyContentTokens,
      description: 'CSS justify-content.',
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    alignItems: {
      control: { type: 'select' },
      options: flexAlignItemsTokens,
      description: 'CSS align-items.',
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    flexWrap: {
      control: { type: 'select' },
      options: flexWrapTokens,
      description: 'CSS flex-wrap.',
      table: {
        category: 'Layout',
        type: { summary: 'string' },
        defaultValue: { summary: 'nowrap' },
      },
    },
    gap,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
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
  args: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100px',
    bg: 'secondary',
    borderRadius: 'sm',
  },
}

export const SpaceBetween: Story = {
  args: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    p: 2,
    bg: 'secondary',
    borderRadius: 'sm',
  },
}

export const Wrap: Story = {
  args: { flexDirection: 'row', flexWrap: 'wrap', height: 'auto' },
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
