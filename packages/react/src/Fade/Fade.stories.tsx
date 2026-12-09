import type { Meta, StoryObj } from '@storybook/react-vite'
import { Paper } from '../Paper'
import { exampleArgs } from '../utils/test/renderExample'
import { TransitionToggle, transitionControls } from '../utils/test/storiesTransition'
import { fadeCatalog } from '@gild-ui/core/catalog/entries'
import { transitionEasingArgTypes } from '@gild-ui/shared/stories/storiesTransition'
import { Fade } from './Fade'

const meta: Meta<typeof Fade> = {
  title: 'Theme/Fade',
  component: Fade,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: [...transitionControls] },
  },
  args: exampleArgs(fadeCatalog.example),
  argTypes: transitionEasingArgTypes,
}

export default meta
type Story = StoryObj<typeof Fade>

const surface = (
  <Paper p={3} width="12rem">
    Fade
  </Paper>
)

export const Default: Story = {
  render: (args) => <Fade {...args}>{surface}</Fade>,
}

// Moved by hand, from out to in and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <TransitionToggle>
      {(isShown) => (
        <Fade {...args} isShown={isShown}>
          {surface}
        </Fade>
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
        <Fade {...args} isShown={isShown} shouldMountOnEnter shouldUnmountOnExit>
          {surface}
        </Fade>
      )}
    </TransitionToggle>
  ),
}
