import type { Meta, StoryObj } from '@storybook/react-vite'
import { Paper } from '../Paper'
import { Typography } from '@gild-ui/react-core/Typography'
import { exampleArgs } from '../utils/test/renderExample'
import { TransitionToggle } from '../utils/test/storiesTransition'
import { collapseCatalog } from '@gild-ui/core/catalog/entries'
import { collapseArgTypes, collapseControls } from '@gild-ui/shared/stories/Collapse'
import { Collapse } from './Collapse'

const meta: Meta<typeof Collapse> = {
  title: 'Theme/Collapse',
  component: Collapse,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: collapseControls },
  },
  args: exampleArgs(collapseCatalog.example),
  argTypes: collapseArgTypes,
}

export default meta
type Story = StoryObj<typeof Collapse>

const content = (
  <Paper p={3} width="16rem">
    <Typography variant="body2">
      Content that opens and closes. Its height is a grid track that follows the content as it
      moves, so content that grows keeps showing.
    </Typography>
  </Paper>
)

export const Default: Story = {
  render: (args) => <Collapse {...args}>{content}</Collapse>,
}

// Moved by hand, from closed to open and back.
export const Toggled: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <TransitionToggle>
      {(isShown) => (
        <Collapse {...args} isShown={isShown}>
          {content}
        </Collapse>
      )}
    </TransitionToggle>
  ),
}

// Closed, it keeps some of its height.
export const CollapsedSize: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <TransitionToggle>
      {(isShown) => (
        <Collapse {...args} isShown={isShown} collapsedSize={40}>
          {content}
        </Collapse>
      )}
    </TransitionToggle>
  ),
}

export const Horizontal: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <TransitionToggle>
      {(isShown) => (
        <Collapse {...args} isShown={isShown} orientation="horizontal">
          {content}
        </Collapse>
      )}
    </TransitionToggle>
  ),
}

// Out of the tree until first opened, and again once closed.
export const Unmounted: Story = {
  parameters: { controls: { include: [] } },
  render: (args) => (
    <TransitionToggle>
      {(isShown) => (
        <Collapse {...args} isShown={isShown} shouldMountOnEnter shouldUnmountOnExit>
          {content}
        </Collapse>
      )}
    </TransitionToggle>
  ),
}
