import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { slideCatalog } from '@gild-ui/core/catalog/entries'
import { slideArgTypes, slideControls } from '@gild-ui/shared/stories/Slide'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { slideDirectionTokens } from '../testing/stories/storiesOptions'
import {
  TransitionToggle,
  renderToggledTransition,
  renderTransition,
  transitionProps,
} from '../testing/stories/storiesTransition'
import { Flex } from '../Flex'
import { Paper } from '../Paper'
import { Slide } from './Slide'
import type { SlideDirection } from './Slide.types'

const meta: Meta = {
  title: 'Theme/Slide',
  component: storyComponent(Slide),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: slideControls },
  },
  args: exampleArgs(slideCatalog.example),
  argTypes: slideArgTypes,
}

export default meta
type Story = StoryObj

const surface = () => h(Paper, { p: 3, width: '12rem' }, () => 'Slide')

export const Default: Story = {
  render: renderTransition(Slide, surface),
}

// Moved by hand, from out to in and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Slide, surface),
}

// Out of the tree until first shown, and again once out.
export const Unmounted: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Slide, surface, {
    shouldMountOnEnter: true,
    shouldUnmountOnExit: true,
  }),
}

/** A toggle that slides a surface in from `direction`, as an item of the Directions row. */
const directionToggle = (args: Record<string, unknown>, direction: SlideDirection) =>
  h(TransitionToggle, {
    key: direction,
    content: (isShown: boolean) =>
      h(Slide, { ...transitionProps(args), direction, isShown }, () =>
        h(Paper, { p: 2 }, () => direction)
      ),
  })

// Each edge it can come from.
export const Directions: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => ({
    render: () =>
      h(Flex, { gap: 2 }, () =>
        slideDirectionTokens.map((direction) => directionToggle(args, direction))
      ),
  }),
}
