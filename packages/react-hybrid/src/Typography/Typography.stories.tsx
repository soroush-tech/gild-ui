import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  typographyArgTypes,
  typographyControls,
  typographyDefaultArgs,
} from '@gild-ui/shared/stories/Typography'
import { Typography } from './Typography'

const meta: Meta<typeof Typography> = {
  title: 'Theme/Typography',
  component: Typography,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: typographyControls },
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Text content rendered inside the element.',
      table: { category: 'Content' },
    },
    ...typographyArgTypes,
  },
}

export default meta
type Story = StoryObj<typeof Typography>

export const Default: Story = { args: typographyDefaultArgs }

export const NoWrap: Story = { args: { ...typographyDefaultArgs, noWrap: true } }
