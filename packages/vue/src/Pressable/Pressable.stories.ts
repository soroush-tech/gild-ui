import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { pressableCatalog } from '@gild-ui/core/catalog/entries'
import { buttonColorTokens, pressableFeedbackTokens } from '../testing/stories/storiesOptions'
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
    controls: {
      include: [
        'as',
        'feedback',
        'color',
        'activeOpacity',
        'disabled',
        'href',
        'target',
        'rel',
        'type',
        'p',
        'borderRadius',
      ],
    },
  },
  args: exampleArgs(pressableCatalog.example),
  argTypes: {
    target: {
      control: { type: 'select' },
      options: ['_self', '_blank', '_parent', '_top'],
      description: 'Anchor `target` - only meaningful with `href`.',
      table: { category: 'Behavior' },
    },
    rel: {
      control: 'text',
      description: 'Anchor `rel` - only meaningful with `href`.',
      table: { category: 'Behavior' },
    },
    type: {
      control: { type: 'select' },
      options: ['button', 'submit', 'reset'],
      description:
        'Emitted only for `as="button"`, so a surface in a form never submits by accident.',
      table: { category: 'Behavior', defaultValue: { summary: 'button' } },
    },
    as: {
      control: { type: 'inline-radio' },
      options: ['div', 'button', 'span'],
      description:
        'Element to render. `div` (default) and any other tag get button semantics via a ' +
        'role, tab stop, and Enter/Space handling; `button` is native.',
      table: { category: 'Behavior', defaultValue: { summary: 'div' } },
    },
    feedback: {
      control: { type: 'inline-radio' },
      options: pressableFeedbackTokens,
      description:
        'Feedback shown while held - `none` leaves the content untouched, `opacity` dims it, ' +
        '`highlight` tints the surface behind it.',
      table: { category: 'Behavior', defaultValue: { summary: 'none' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: 'Palette the `highlight` tint derives from - resolves against `theme.palette`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
    },
    activeOpacity: {
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      description: 'Opacity held content fades to under `feedback="opacity"`.',
      table: { category: 'Behavior', defaultValue: { summary: '0.7' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the surface - suppresses press feedback and the pointer cursor.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    href: {
      control: 'text',
      description: 'Renders an `a` element instead of the default `div` when set.',
      table: { category: 'Behavior' },
    },
    p: {
      control: { type: 'select' },
      options: [0, 1, 2, 3, 4],
      description: 'Padding - resolves from `theme.space`. Zero by default, like every other box.',
      table: { category: 'Spacing', type: { summary: 'space' }, defaultValue: { summary: '0' } },
    },
    borderRadius: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'Border radius - resolves from `theme.radii`. Clips the `highlight` tint.',
      table: { category: 'Visual', type: { summary: 'sm | md | lg' } },
    },
  },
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
