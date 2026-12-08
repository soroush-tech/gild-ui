import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { collapseCatalog } from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import {
  collapseOrientationTokens,
  transitionEasingTokens,
} from '../testing/stories/storiesOptions'
import {
  TransitionToggle,
  transitionArgTypes,
  transitionControls,
} from '../testing/stories/storiesTransition'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import { Collapse } from './Collapse'

const meta: Meta = {
  title: 'Theme/Collapse',
  component: storyComponent(Collapse),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls, 'orientation', 'collapsedSize'] },
  },
  args: exampleArgs(collapseCatalog.example),
  argTypes: {
    ...transitionArgTypes,
    easing: {
      control: { type: 'select' },
      options: transitionEasingTokens,
      description: 'Which easing of `theme.transitions.easing` it moves by.',
      table: { category: 'Behavior', defaultValue: { summary: 'standard' } },
    },
    orientation: {
      control: { type: 'inline-radio' },
      options: collapseOrientationTokens,
      description: 'Which way it opens - by its height, or its width.',
      table: { category: 'Layout', defaultValue: { summary: 'vertical' } },
    },
    collapsedSize: {
      control: 'text',
      description: 'The height - or width - it keeps when closed. A number is pixels.',
      table: { category: 'Layout', defaultValue: { summary: '0' } },
    },
  },
}

export default meta
type Story = StoryObj

// The args without the example's `children`: the story's own content is the default slot.
const propsOf = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props
}

const content = () =>
  h(Paper, { p: 3, width: '16rem' }, () =>
    h(
      Typography,
      { variant: 'body2' },
      () =>
        'Content that opens and closes. Its height is measured as it moves, and left to it once it is open, so content that grows keeps showing.'
    )
  )

export const Default: Story = {
  render: (args) => ({ render: () => h(Collapse, propsOf(args), content) }),
}

// Moved by hand, from closed to open and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(TransitionToggle, {
        content: (isShown: boolean) => h(Collapse, { ...propsOf(args), isShown }, content),
      }),
  }),
}

// Closed, it keeps some of its height.
export const CollapsedSize: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(TransitionToggle, {
        content: (isShown: boolean) =>
          h(Collapse, { ...propsOf(args), isShown, collapsedSize: 40 }, content),
      }),
  }),
}

export const Horizontal: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(TransitionToggle, {
        content: (isShown: boolean) =>
          h(Collapse, { ...propsOf(args), isShown, orientation: 'horizontal' }, content),
      }),
  }),
}

// Out of the tree until first opened, and again once closed.
export const Unmounted: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(TransitionToggle, {
        content: (isShown: boolean) =>
          h(
            Collapse,
            { ...propsOf(args), isShown, shouldMountOnEnter: true, shouldUnmountOnExit: true },
            content
          ),
      }),
  }),
}
