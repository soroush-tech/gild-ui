import type { Meta, StoryObj } from '@storybook/react-vite'
import { Typography } from '../Typography'
import { View } from '../View'
import { Portal, PortalHost } from './Portal'

const meta: Meta<typeof Portal> = {
  title: 'Theme/Portal',
  component: Portal,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { include: [] },
  },
}

export default meta
type Story = StoryObj<typeof Portal>

// The banner is written inside the box, and drawn at the end of the page: the body on the web, the
// host on a phone.
export const Default: Story = {
  render: () => (
    <PortalHost>
      <View p={3} borderWidth="thin" borderStyle="solid" borderColor="primary" borderRadius="md">
        <Typography variant="caption">The box that renders the portal</Typography>
        <Portal>
          <View p={3} bg="paper">
            <Typography variant="body2">Rendered out of place</Typography>
          </View>
        </Portal>
      </View>
    </PortalHost>
  ),
}
