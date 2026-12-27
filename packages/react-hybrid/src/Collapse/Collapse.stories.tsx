import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { collapseArgTypes, collapseControls } from '@gild-ui/shared/stories/Collapse'
import { Button } from '../Button'
import { View } from '../View'
import { Collapse } from './Collapse'

const meta: Meta<typeof Collapse> = {
  title: 'Theme/Collapse',
  component: Collapse,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: collapseControls },
  },
  args: { isShown: true },
  argTypes: collapseArgTypes,
}

export default meta
type Story = StoryObj<typeof Collapse>

const content = (
  <View p={3} bg="paper" borderRadius="md" width="16rem">
    The content opens and closes by its height; horizontal, by its width.
  </View>
)

export const Default: Story = {
  render: (args) => <Collapse {...args}>{content}</Collapse>,
}

// Closed, it keeps a size of its own and stays shown.
export const CollapsedSize: Story = {
  args: { isShown: false, collapsedSize: 40 },
  render: (args) => <Collapse {...args}>{content}</Collapse>,
}

export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
  render: (args) => <Collapse {...args}>{content}</Collapse>,
}

// What follows a Collapse moves with it: a button opens it, and the box below moves down as it opens.
const PushDemo = (args: Partial<ComponentProps<typeof Collapse>>) => {
  const [isShown, setIsShown] = useState(false)
  return (
    <View>
      <Button onClick={() => setIsShown(!isShown)}>Toggle</Button>
      <Collapse {...args} isShown={isShown} data-testid="collapse">
        <View data-testid="content" p={3} bg="paper" width="16rem" height="5rem">
          Content that pushes what follows it.
        </View>
      </Collapse>
      <View data-testid="below">Below</View>
    </View>
  )
}

/**
 * Opens slowly; in a browser the move is paused midway and measured: the root's one grid track is
 * the only thing that moves, the root is that part of the content's height, and the box below has
 * moved as far.
 */
export const PushesContent: Story = {
  args: { timeout: 1000 },
  render: (args) => <PushDemo {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const root = canvas.getByTestId('collapse')
    const box = (testId: string) => canvas.getByTestId(testId).getBoundingClientRect()
    const top = box('collapse').top
    const full = box('content').height
    await expect(box('collapse').height).toBe(0)
    await expect(box('below').top).toBe(top)
    await expect(root.firstElementChild).toHaveAttribute('inert')
    await userEvent.click(canvas.getByRole('button', { name: 'Toggle' }))
    await waitFor(() => expect(root.getAnimations()).toHaveLength(1))
    const moves = root.getAnimations({ subtree: true })
    await expect(moves.map((move) => (move as CSSTransition).transitionProperty)).toEqual([
      'grid-template-rows',
    ])
    for (const move of moves) {
      move.pause()
      move.currentTime = 500
    }
    const progress = moves[0].effect!.getComputedTiming().progress!
    await expect(progress).toBeGreaterThan(0)
    await expect(progress).toBeLessThan(1)
    await expect(Math.abs(box('collapse').height - full * progress)).toBeLessThan(1)
    await expect(Math.abs(box('below').top - (top + full * progress))).toBeLessThan(1)
    await expect(root.firstElementChild).not.toHaveAttribute('inert')
    for (const move of moves) move.finish()
    await expect(box('collapse').height).toBe(full)
    await expect(box('below').top).toBe(top + full)
  },
}
