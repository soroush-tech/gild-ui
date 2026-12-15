import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { growCatalog } from '@gild-ui/core/catalog/entries'
import { transitionEasingArgTypes } from '@gild-ui/shared/stories/storiesTransition'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import {
  renderToggledTransition,
  renderTransition,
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
  argTypes: transitionEasingArgTypes,
}

export default meta
type Story = StoryObj

const surface = () => h(Paper, { p: 3, width: '12rem' }, () => 'Grow')

export const Default: Story = {
  render: renderTransition(Grow, surface),
}

// Moved by hand, from out to in and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Grow, surface),
}

// Out of the tree until first shown, and again once out.
export const Unmounted: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Grow, surface, {
    shouldMountOnEnter: true,
    shouldUnmountOnExit: true,
  }),
}
