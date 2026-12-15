import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  imageArgTypes,
  imageControls,
  imageCoverArgs,
  imageDefaultArgs,
  imageWithFallbackArgs,
} from '@gild-ui/shared/stories/Image'
import { Image } from './Image'

const meta: Meta<typeof Image> = {
  title: 'Theme/Image',
  component: Image,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: imageControls },
  },
  argTypes: imageArgTypes,
}

export default meta
type Story = StoryObj<typeof Image>

export const Default: Story = { args: imageDefaultArgs }
export const Cover: Story = { args: imageCoverArgs }
export const WithFallback: Story = { args: imageWithFallbackArgs }
