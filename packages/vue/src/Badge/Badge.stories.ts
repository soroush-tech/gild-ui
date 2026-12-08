import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type VNodeChild } from 'vue'
import { badgeCatalog, badgeOverlapValues, badgeVariantValues } from '@gild-ui/core/catalog/entries'
import { m } from '../testing/stories/storiesArgs'
import { buttonColorTokens } from '../testing/stories/storiesOptions'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Avatar } from '../Avatar'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Icon } from '../Icon'
import { Badge } from './Badge'

const meta: Meta = {
  title: 'Theme/Badge',
  component: storyComponent(Badge),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'badgeContent',
        'max',
        'variant',
        'color',
        'isHidden',
        'shouldShowZero',
        'overlap',
        'badgeLabel',
        'm',
      ],
    },
  },
  args: exampleArgs(badgeCatalog.example),
  argTypes: {
    badgeContent: {
      control: 'text',
      description: 'The count or the text. A number over `max` shows as `max+`.',
      table: { category: 'Content' },
    },
    max: {
      control: 'number',
      description: 'Above it, a number shows as `max+`.',
      table: { category: 'Content', defaultValue: { summary: '99' } },
    },
    variant: {
      control: { type: 'inline-radio' },
      options: badgeVariantValues,
      description: 'A count, or only a dot.',
      table: { category: 'Visual', defaultValue: { summary: 'standard' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: 'Resolves to `theme.palette`.',
      table: { category: 'Visual', defaultValue: { summary: 'error' } },
    },
    isHidden: {
      control: 'boolean',
      description: 'Draws no badge.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    shouldShowZero: {
      control: 'boolean',
      description: 'Draws a badge for a count of zero.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    overlap: {
      control: { type: 'inline-radio' },
      options: badgeOverlapValues,
      description: "Sits on the box's corner, or on the curve of a circle.",
      table: { category: 'Layout', defaultValue: { summary: 'rectangular' } },
    },
    badgeLabel: {
      control: 'text',
      description: 'What a screen reader hears of the badge, with its child - no built-in English.',
      table: { category: 'Content' },
    },
    m,
  },
}

export default meta
type Story = StoryObj

const inbox = () => h(Icon, { name: 'star', size: 'lg', color: 'inherit' })

// A badge of the story's args over `content`, its default slot - which replaces the `children` arg.
const badge = (
  args: Record<string, unknown>,
  props: Record<string, unknown> = {},
  content: () => VNodeChild = inbox
) => h(Badge, { ...args, children: undefined, ...props }, content)

export const Default: Story = {
  render: (args) => ({ render: () => badge(args) }),
}

export const Dot: Story = {
  args: { variant: 'dot', badgeContent: undefined },
  render: (args) => ({ render: () => badge(args) }),
}

export const Colors: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'center' }, () =>
        buttonColorTokens.map((color) => badge(args, { key: color, color }))
      ),
  }),
}

export const Corners: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'center' }, () =>
        (['top', 'bottom'] as const).flatMap((vertical) =>
          (['start', 'end'] as const).map((horizontal) =>
            badge(args, {
              key: `${vertical}-${horizontal}`,
              anchorOrigin: { vertical, horizontal },
            })
          )
        )
      ),
  }),
}

export const OnACircle: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () => badge(args, { overlap: 'circular' }, () => h(Avatar, null, () => 'M')),
  }),
}

export const Counts: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { flexDirection: 'row', gap: 3, alignItems: 'center' }, () =>
        [0, 7, 99, 100, 1000].map((count) =>
          badge(args, { key: count, badgeContent: count, shouldShowZero: true })
        )
      ),
  }),
}

// A screen reader hears the label with the button: "Inbox, 4 unread".
export const WithALabel: Story = {
  args: { badgeLabel: '4 unread' },
  render: (args) => ({
    render: () =>
      badge(args, {}, () => h(Button, { variant: 'outlined', size: 'sm' }, () => 'Inbox')),
  }),
}
