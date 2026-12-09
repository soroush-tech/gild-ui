import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  avatarArgTypes,
  avatarControls,
  avatarFallbackImageArgs,
  avatarFallbackInitialsArgs,
  avatarWithImageArgs,
  avatarWithRingArgs,
} from '@gild-ui/shared/stories/Avatar'
import { Avatar } from './Avatar'

const meta: Meta<typeof Avatar> = {
  title: 'Theme/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { include: avatarControls },
  },
  argTypes: avatarArgTypes,
}

export default meta
type Story = StoryObj<typeof Avatar>

export const WithImage: Story = { args: avatarWithImageArgs }
export const FallbackImage: Story = { args: avatarFallbackImageArgs }
export const FallbackInitials: Story = { args: avatarFallbackInitialsArgs }
export const WithRing: Story = { args: avatarWithRingArgs }
