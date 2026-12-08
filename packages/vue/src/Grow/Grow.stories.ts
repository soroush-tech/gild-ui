import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { growCatalog } from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { transitionEasingTokens } from '../testing/stories/storiesOptions'
import {
  TransitionToggle,
  transitionArgTypes,
  transitionControls,
} from '../testing/stories/storiesTransition'
import { Paper } from '../Paper'
import { Grow } from './Grow'

const meta: Meta = {
  title: 'Theme/Grow',
  component: storyComponent(Grow),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls] },
  },
  args: exampleArgs(growCatalog.example),
  argTypes: {
    ...transitionArgTypes,
    easing: {
      control: { type: 'select' },
      options: transitionEasingTokens,
      description: 'Which easing of `theme.transitions.easing` it moves by.',
      table: { category: 'Behavior', defaultValue: { summary: 'standard' } },
    },
  },
}

export default meta
type Story = StoryObj

// The args without the example's `children`: the story's own surface is the default slot.
const propsOf = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props
}

const surface = () => h(Paper, { p: 3, width: '12rem' }, () => 'Grow')

export const Default: Story = {
  render: (args) => ({ render: () => h(Grow, propsOf(args), surface) }),
}

// Moved by hand, from out to in and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(TransitionToggle, {
        content: (isShown: boolean) => h(Grow, { ...propsOf(args), isShown }, surface),
      }),
  }),
}

// Out of the tree until first shown, and again once out.
export const Unmounted: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(TransitionToggle, {
        content: (isShown: boolean) =>
          h(
            Grow,
            { ...propsOf(args), isShown, shouldMountOnEnter: true, shouldUnmountOnExit: true },
            surface
          ),
      }),
  }),
}
