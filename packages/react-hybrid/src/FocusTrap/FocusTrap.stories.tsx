import type { Meta, StoryObj } from '@storybook/react-vite'
import { focusTrapArgTypes, focusTrapControls } from '@gild-ui/shared/stories/FocusTrap'
import { Flex } from '../Flex'
import { View } from '../View'
import { FocusTrap } from './FocusTrap'

const meta: Meta<typeof FocusTrap> = {
  title: 'Theme/FocusTrap',
  component: FocusTrap,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: focusTrapControls },
  },
  argTypes: focusTrapArgTypes,
}

export default meta
type Story = StoryObj<typeof FocusTrap>

// Tab and Shift+Tab cycle between the two buttons, on the web; a phone's screen reader starts inside.
export const Default: Story = {
  render: (args) => (
    <FocusTrap {...args}>
      <Flex gap={2} p={3} bg="paper" borderRadius="md">
        <View as="button">First</View>
        <View as="button">Last</View>
      </Flex>
    </FocusTrap>
  ),
}
