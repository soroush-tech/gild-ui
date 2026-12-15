import type { Meta, StoryObj } from '@storybook/react-vite'
import { appBarArgTypes, appBarControls } from '@gild-ui/shared/stories/AppBar'
import { Typography } from '../Typography'
import { AppBar } from './AppBar'

const meta: Meta<typeof AppBar> = {
  title: 'Layout/AppBar',
  component: AppBar,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { include: appBarControls },
  },
  argTypes: appBarArgTypes,
}

export default meta
type Story = StoryObj<typeof AppBar>

export const Default: Story = {
  args: { color: 'paper' },
  render: (args) => (
    <AppBar {...args} flexDirection="row" alignItems="center" justifyContent="space-between">
      <Typography variant="h6">Gild UI</Typography>
      Menu
    </AppBar>
  ),
}

export const Sizes: Story = {
  render: () => (
    <>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <AppBar key={size} size={size} color="paper" mb={2}>
          {size}
        </AppBar>
      ))}
    </>
  ),
}
