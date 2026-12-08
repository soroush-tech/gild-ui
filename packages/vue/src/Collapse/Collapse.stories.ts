import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { collapseCatalog } from '@gild-ui/core/catalog/entries'
import { collapseArgTypes, collapseControls } from '@gild-ui/shared/stories/Collapse'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { renderToggledTransition, renderTransition } from '../testing/stories/storiesTransition'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import { Collapse } from './Collapse'

const meta: Meta = {
  title: 'Theme/Collapse',
  component: storyComponent(Collapse),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: collapseControls },
  },
  args: exampleArgs(collapseCatalog.example),
  argTypes: collapseArgTypes,
}

export default meta
type Story = StoryObj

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
  render: renderTransition(Collapse, content),
}

// Moved by hand, from closed to open and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Collapse, content),
}

// Closed, it keeps some of its height.
export const CollapsedSize: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Collapse, content, { collapsedSize: 40 }),
}

export const Horizontal: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Collapse, content, { orientation: 'horizontal' }),
}

// Out of the tree until first opened, and again once closed.
export const Unmounted: Story = {
  parameters: { controls: { include: [] } },
  render: renderToggledTransition(Collapse, content, {
    shouldMountOnEnter: true,
    shouldUnmountOnExit: true,
  }),
}
