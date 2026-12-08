import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { cardCatalog } from '@gild-ui/core/catalog/entries'
import { cardArgTypes, cardControls } from '@gild-ui/shared/stories/Card'
import { exampleArgs, renderChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { View } from '../View'
import { Card } from './Card'

const meta: Meta = {
  title: 'Theme/Card',
  component: storyComponent(Card),
  tags: ['autodocs'],
  render: renderChildren(Card),
  parameters: {
    layout: 'padded',
    controls: { include: cardControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Additional content rendered below the caption - the default slot.',
      table: { category: 'Content' },
    },
    ...cardArgTypes,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: exampleArgs(cardCatalog.example),
}

export const Paper: Story = {
  render: () => ({
    render: () =>
      h(Card, {
        variant: 'paper',
        p: 3,
        title: 'Paper',
        caption: 'Default surface with elevation shadow.',
      }),
  }),
}

export const BracketBox: Story = {
  render: () => ({
    render: () =>
      h(Card, {
        variant: 'bracketBox',
        p: 3,
        elevation: 0,
        title: 'BracketBox',
        caption: 'Flat surface with corner bracket accents.',
      }),
  }),
}

export const WithIcon: Story = {
  render: () => ({
    render: () =>
      h(Card, {
        variant: 'interactive',
        icon: 'account_tree',
        iconProps: { color: 'primary', size: '2.25rem' },
        p: 4,
        bg: 'paper',
        title: 'System Scalability',
        caption: 'Pass an icon name and the card renders it.',
      }),
  }),
}

export const Interactive: Story = {
  render: () => ({
    render: () =>
      h(Card, {
        variant: 'interactive',
        p: 3,
        bg: 'paper',
        title: 'Interactive',
        caption: 'Hover to fill with the secondary background.',
      }),
  }),
}

export const Variants: Story = {
  render: () => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 3, flexWrap: 'wrap' }, () => [
        h(Card, { variant: 'paper', p: 3, title: 'paper', caption: 'Default card variant.' }),
        h(Card, {
          variant: 'bracketBox',
          p: 3,
          elevation: 0,
          title: 'bracketBox',
          caption: 'Corner bracket variant.',
        }),
        h(Card, {
          variant: 'interactive',
          p: 3,
          bg: 'paper',
          title: 'interactive',
          caption: 'Hover-fill variant.',
        }),
      ]),
  }),
}

export const TitleOnly: Story = {
  render: () => ({
    render: () => h(Card, { p: 3, title: 'Title Only' }),
  }),
}

export const SubtitleOnly: Story = {
  render: () => ({
    render: () => h(Card, { p: 3, caption: 'Subtitle only - no title above it.' }),
  }),
}

const stackItem = (item: string) => h(View, { key: item, p: 0.5 }, () => item)

export const WithChildren: Story = {
  render: () => ({
    render: () =>
      h(
        Card,
        { variant: 'bracketBox', p: 3, elevation: 0, title: 'Stack', caption: 'Tech in use.' },
        () => h(View, { mt: 2 }, () => ['Vue', 'TypeScript', 'Vite'].map(stackItem))
      ),
  }),
}
