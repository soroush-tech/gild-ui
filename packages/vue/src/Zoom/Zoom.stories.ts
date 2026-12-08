import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { zoomCatalog } from '@gild-ui/core/catalog/entries'
import { transitionEasingArgTypes } from '@gild-ui/shared/stories/storiesTransition'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import {
  renderToggledTransition,
  renderTransition,
  transitionControls,
} from '../testing/stories/storiesTransition'
import { Paper } from '../Paper'
import { Zoom } from './Zoom'

const meta: Meta = {
  title: 'Theme/Zoom',
  component: storyComponent(Zoom),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls] },
  },
  args: exampleArgs(zoomCatalog.example),
  argTypes: transitionEasingArgTypes,
}

export default meta
type Story = StoryObj

const surface = () => h(Paper, { p: 3, width: '12rem' }, () => 'Zoom')

export const Default: Story = {
  render: renderTransition(Zoom, surface),
}

// Moved by hand, from out to in and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Zoom, surface),
}

// Out of the tree until first shown, and again once out.
export const Unmounted: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Zoom, surface, {
    shouldMountOnEnter: true,
    shouldUnmountOnExit: true,
  }),
}
