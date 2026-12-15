import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, shallowRef, type Component } from 'vue'
import {
  popoverArgTypes,
  popoverArgs,
  popoverControls,
  popoverPlacementArgs,
} from '@gild-ui/shared/stories/Popover'
import { StyleSheet } from '..'
import { Button } from '../Button'
import { Typography } from '../Typography'
import { View } from '../View'
import { storyComponent } from '../testing/stories/renderExample'
import { Popover } from './Popover'
import type { PopoverOrigin } from './Popover.types'

const sheet = StyleSheet.create({
  content: { maxWidth: 240 },
  centered: { minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' },
})

/** Story-only args: the object origins are split into select boxes for easy tweaking. */
type PopoverStoryArgs = Record<string, unknown> & {
  anchorOriginVertical: PopoverOrigin['vertical']
  anchorOriginHorizontal: PopoverOrigin['horizontal']
  transformOriginVertical: PopoverOrigin['vertical']
  transformOriginHorizontal: PopoverOrigin['horizontal']
}

/** What the demo's popover holds. */
const popoverContent = () =>
  h(View, { p: 3, style: sheet.content }, () =>
    h(
      Typography,
      { variant: 'body2' },
      () =>
        'Portaled content, positioned relative to the button and closed on Escape or an outside click.'
    )
  )

/** Composes the split origin args back into the object props Popover expects. */
const renderDemo = (args: PopoverStoryArgs) => ({
  setup() {
    const anchor = shallowRef<HTMLElement | null>(null)
    return () => {
      const {
        anchorOriginVertical,
        anchorOriginHorizontal,
        transformOriginVertical,
        transformOriginHorizontal,
        ...props
      } = args
      return [
        h(
          Button,
          { onClick: (event: MouseEvent) => (anchor.value = event.currentTarget as HTMLElement) },
          () => 'Open popover'
        ),
        // Spread first so the demo's own open/anchorEl/close always win over args.
        h(
          Popover,
          {
            ...props,
            anchorOrigin: { vertical: anchorOriginVertical, horizontal: anchorOriginHorizontal },
            transformOrigin: {
              vertical: transformOriginVertical,
              horizontal: transformOriginHorizontal,
            },
            open: Boolean(anchor.value),
            anchorEl: anchor.value,
            onClose: () => (anchor.value = null),
          },
          popoverContent
        ),
      ]
    }
  },
})

// Centers the trigger so a popover on any side stays inside the canvas.
const centeredDecorator = (story: () => Component) => ({
  render: () => h(View, { style: sheet.centered }, () => h(story())),
})

const meta: Meta<PopoverStoryArgs> = {
  title: 'Theme/Popover',
  component: storyComponent(Popover),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: popoverControls },
  },
  args: popoverArgs,
  // The slot, the emit and the template ref in Vue's words.
  argTypes: {
    ...popoverArgTypes,
    children: {
      ...popoverArgTypes.children,
      description: 'The content of the popover - the default slot.',
    },
    onClose: {
      ...popoverArgTypes.onClose,
      description: 'The `close` emit - fired on Escape or a click outside the surface.',
    },
    action: {
      ...popoverArgTypes.action,
      description: 'The template ref exposes `updatePosition()`.',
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

// -- Placement examples: the popover opens on each side of the anchor --

/** A placement story: the trigger centered, the popover on `side` of it. */
const placementStory = (side: keyof typeof popoverPlacementArgs): Story => ({
  decorators: [centeredDecorator],
  args: popoverPlacementArgs[side],
})

/** Below the anchor (default). */
export const Bottom: Story = placementStory('bottom')

/** Above the anchor. */
export const Top: Story = placementStory('top')

/** To the right of the anchor. */
export const Right: Story = placementStory('right')

/** To the left of the anchor. */
export const Left: Story = placementStory('left')
