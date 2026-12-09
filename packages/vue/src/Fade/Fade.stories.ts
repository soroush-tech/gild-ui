import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { fadeCatalog } from '@gild-ui/core/catalog/entries'
import { transitionEasingArgTypes } from '@gild-ui/shared/stories/storiesTransition'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import {
  renderToggledTransition,
  renderTransition,
  transitionControls,
} from '../testing/stories/storiesTransition'
import { Paper } from '../Paper'
import { Fade } from './Fade'

const meta: Meta = {
  title: 'Theme/Fade',
  component: storyComponent(Fade),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls] },
  },
  args: exampleArgs(fadeCatalog.example),
  argTypes: transitionEasingArgTypes,
}

export default meta
type Story = StoryObj

const surface = () => h(Paper, { p: 3, width: '12rem' }, () => 'Fade')

export const Default: Story = {
  render: renderTransition(Fade, surface),
}

// Moved by hand, from out to in and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Fade, surface),
}

// Out of the tree until first shown, and again once out.
export const Unmounted: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Fade, surface, {
    shouldMountOnEnter: true,
    shouldUnmountOnExit: true,
  }),
}
