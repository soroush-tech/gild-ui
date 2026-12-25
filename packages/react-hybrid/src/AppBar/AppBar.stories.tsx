import type { Meta, StoryObj } from '@storybook/react-vite'
import { appBarArgTypes, appBarControls } from '@gild-ui/shared/stories/AppBar'
import { Typography } from '../Typography'
import { View } from '../View'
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

// A page has one banner: each sample is a page of its own, an article, whose header is its own.
export const Sizes: Story = {
  render: () => (
    <>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <View as="article" key={size} mb={2}>
          <AppBar size={size} color="paper">
            {size}
          </AppBar>
        </View>
      ))}
    </>
  ),
}
