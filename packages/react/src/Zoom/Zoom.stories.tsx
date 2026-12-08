import type { Meta, StoryObj } from '@storybook/react-vite'
import { Paper } from '../Paper'
import { exampleArgs } from '../utils/test/renderExample'
import { TransitionToggle, transitionControls } from '../utils/test/storiesTransition'
import { zoomCatalog } from '@gild-ui/core/catalog/entries'
import { transitionEasingArgTypes } from '@gild-ui/shared/stories/storiesTransition'
import { Zoom } from './Zoom'

const meta: Meta<typeof Zoom> = {
  title: 'Theme/Zoom',
  component: Zoom,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls] },
  },
  args: exampleArgs(zoomCatalog.example),
  argTypes: transitionEasingArgTypes,
}

export default meta
type Story = StoryObj<typeof Zoom>

const surface = (
  <Paper p={3} width="12rem">
    Zoom
  </Paper>
)

export const Default: Story = {
  render: (args) => <Zoom {...args}>{surface}</Zoom>,
}

// Moved by hand, from out to in and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <TransitionToggle>
      {(isShown) => (
        <Zoom {...args} isShown={isShown}>
          {surface}
        </Zoom>
      )}
    </TransitionToggle>
  ),
}

// Out of the tree until first shown, and again once out.
export const Unmounted: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <TransitionToggle>
      {(isShown) => (
        <Zoom {...args} isShown={isShown} shouldMountOnEnter shouldUnmountOnExit>
          {surface}
        </Zoom>
      )}
    </TransitionToggle>
  ),
}
