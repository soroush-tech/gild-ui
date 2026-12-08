import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { slideCatalog } from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { slideDirectionTokens, transitionEasingTokens } from '../testing/stories/storiesOptions'
import {
  TransitionToggle,
  transitionArgTypes,
  transitionControls,
} from '../testing/stories/storiesTransition'
import { Flex } from '../Flex'
import { Paper } from '../Paper'
import { Slide } from './Slide'

const meta: Meta = {
  title: 'Theme/Slide',
  component: storyComponent(Slide),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls, 'direction'] },
  },
  args: exampleArgs(slideCatalog.example),
  argTypes: {
    ...transitionArgTypes,
    easing: {
      control: { type: 'select' },
      options: transitionEasingTokens,
      description: 'Which easing of `theme.transitions.easing` it moves by.',
      table: { category: 'Behavior', defaultValue: { summary: 'standard' } },
    },
    direction: {
      control: { type: 'inline-radio' },
      options: slideDirectionTokens,
      description: 'The edge it slides in from. Mirrored in right-to-left pages.',
      table: { category: 'Layout', defaultValue: { summary: 'down' } },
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

const surface = () => h(Paper, { p: 3, width: '12rem' }, () => 'Slide')

export const Default: Story = {
  render: (args) => ({ render: () => h(Slide, propsOf(args), surface) }),
}

// Moved by hand, from out to in and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(TransitionToggle, {
        content: (isShown: boolean) => h(Slide, { ...propsOf(args), isShown }, surface),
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
            Slide,
            { ...propsOf(args), isShown, shouldMountOnEnter: true, shouldUnmountOnExit: true },
            surface
          ),
      }),
  }),
}

// Each edge it can come from.
export const Directions: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        slideDirectionTokens.map((direction) =>
          h(TransitionToggle, {
            key: direction,
            content: (isShown: boolean) =>
              h(Slide, { ...propsOf(args), direction, isShown }, () =>
                h(Paper, { p: 2 }, () => direction)
              ),
          })
        )
      ),
  }),
}
