import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { bg, opacity } from '../testing/stories/storiesArgs'
import { storyComponent } from '../testing/stories/renderExample'
import { Backdrop } from './Backdrop'

const meta: Meta = {
  title: 'Theme/Backdrop',
  component: storyComponent(Backdrop),
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: {
      include: ['bg', 'opacity'],
    },
  },
  argTypes: {
    bg,
    opacity,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: {},
}

export const Tinted: Story = {
  args: {
    bg: 'modal',
  },
}
