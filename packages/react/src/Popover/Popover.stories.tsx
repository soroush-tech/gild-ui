import { useState, type ComponentType } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Typography } from '@gild-ui/react-core/Typography'
import { View } from '@gild-ui/react-core/View'
import { StyleSheet } from '@gild-ui/react-core/style/styled'
import {
  popoverArgTypes,
  popoverArgs,
  popoverControls,
  popoverPlacementArgs,
} from '@gild-ui/shared/stories/Popover'
import { Popover, type PopoverProps, type PopoverOrigin } from './Popover'

const sheet = StyleSheet.create({
  content: { maxWidth: 240 },
  centered: { minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' },
})

/** Story-only args: the object origins are split into select boxes for easy tweaking. */
interface PopoverStoryArgs extends PopoverProps {
  anchorOriginVertical: PopoverOrigin['vertical']
  anchorOriginHorizontal: PopoverOrigin['horizontal']
  transformOriginVertical: PopoverOrigin['vertical']
  transformOriginHorizontal: PopoverOrigin['horizontal']
}

function PopoverDemo(props: Readonly<Partial<PopoverProps>>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  return (
    <>
      <Button onClick={(event) => setAnchor(event.currentTarget)}>Open popover</Button>
      {/* Spread first so the demo's own open/anchorEl/onClose always win over args. */}
      <Popover {...props} open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}>
        <View p={3} style={sheet.content}>
          <Typography variant="body2">
            Portaled content, positioned relative to the button and closed on Escape or an outside
            click.
          </Typography>
        </View>
      </Popover>
    </>
  )
}

/** Composes the split origin args back into the object props Popover expects. */
function renderDemo({
  anchorOriginVertical,
  anchorOriginHorizontal,
  transformOriginVertical,
  transformOriginHorizontal,
  ...args
}: PopoverStoryArgs) {
  return (
    <PopoverDemo
      {...args}
      anchorOrigin={{ vertical: anchorOriginVertical, horizontal: anchorOriginHorizontal }}
      transformOrigin={{ vertical: transformOriginVertical, horizontal: transformOriginHorizontal }}
    />
  )
}

// Centers the trigger so a popover on any side stays inside the canvas.
const centeredDecorator = (Story: ComponentType) => (
  <View style={sheet.centered}>
    <Story />
  </View>
)

const meta: Meta<PopoverStoryArgs> = {
  title: 'Theme/Popover',
  component: Popover,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: popoverControls },
  },
  args: popoverArgs,
  argTypes: {
    ...popoverArgTypes,
    marginThreshold: {
      ...popoverArgTypes.marginThreshold,
      description:
        'Minimum gap from the viewport edge as a spacing token (`theme.space`, e.g. `2` → 16px).',
    },
  },
  render: renderDemo,
}

export default meta
type Story = StoryObj<PopoverStoryArgs>

export const Default: Story = {}

export const WithBackdrop: Story = {
  args: { hasBackdrop: true },
}

// ── Placement examples: the popover opens on each side of the anchor ──

/** Below the anchor (default). */
export const Bottom: Story = {
  decorators: [centeredDecorator],
  args: popoverPlacementArgs.bottom,
}

/** Above the anchor. */
export const Top: Story = {
  decorators: [centeredDecorator],
  args: popoverPlacementArgs.top,
}

/** To the right of the anchor. */
export const Right: Story = {
  decorators: [centeredDecorator],
  args: popoverPlacementArgs.right,
}

/** To the left of the anchor. */
export const Left: Story = {
  decorators: [centeredDecorator],
  args: popoverPlacementArgs.left,
}
