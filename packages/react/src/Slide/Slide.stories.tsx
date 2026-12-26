import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flex } from '@gild-ui/react-core/Flex'
import { Paper } from '../Paper'
import { exampleArgs } from '../utils/test/renderExample'
import { slideDirectionTokens } from '../utils/test/storiesOptions'
import { TransitionToggle } from '../utils/test/storiesTransition'
import { slideCatalog } from '@gild-ui/core/catalog/entries'
import { slideArgTypes, slideControls } from '@gild-ui/shared/stories/Slide'
import { Slide } from './Slide'

const meta: Meta<typeof Slide> = {
  title: 'Theme/Slide',
  component: Slide,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: slideControls },
  },
  args: exampleArgs(slideCatalog.example),
  argTypes: slideArgTypes,
}

export default meta
type Story = StoryObj<typeof Slide>

const surface = (
  <Paper p={3} width="12rem">
    Slide
  </Paper>
)

export const Default: Story = {
  render: (args) => <Slide {...args}>{surface}</Slide>,
}

// Moved by hand, from out to in and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <TransitionToggle>
      {(isShown) => (
        <Slide {...args} isShown={isShown}>
          {surface}
        </Slide>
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
        <Slide {...args} isShown={isShown} shouldMountOnEnter shouldUnmountOnExit>
          {surface}
        </Slide>
      )}
    </TransitionToggle>
  ),
}

// Each edge it can come from.
export const Directions: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <Flex gap={2}>
      {slideDirectionTokens.map((direction) => (
        <TransitionToggle key={direction}>
          {(isShown) => (
            <Slide {...args} direction={direction} isShown={isShown}>
              <Paper p={2}>{direction}</Paper>
            </Slide>
          )}
        </TransitionToggle>
      ))}
    </Flex>
  ),
}
