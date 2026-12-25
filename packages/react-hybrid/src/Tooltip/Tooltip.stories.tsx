import type { Meta, StoryObj } from '@storybook/react-vite'
import { tooltipArgTypes, tooltipControls } from '@gild-ui/shared/stories/Tooltip'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Tooltip } from './Tooltip'
import { TooltipGroup } from './TooltipGroup'

const meta: Meta<typeof Tooltip> = {
  title: 'Overlay/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: { layout: 'centered', controls: { include: tooltipControls } },
  args: { title: 'Saves the file' },
  argTypes: tooltipArgTypes,
}

export default meta
type Story = StoryObj<typeof Tooltip>

// Hover or focus the button on the web; a long press on a phone.
// A button with a text of its own keeps it as its name: the tooltip describes it.
export const Default: Story = {
  args: { shouldDescribeChild: true },
  render: (args) => (
    <Tooltip {...args}>
      <Button>Save</Button>
    </Tooltip>
  ),
}

export const WithArrow: Story = {
  args: { hasArrow: true, placement: 'bottom', shouldDescribeChild: true },
  render: (args) => (
    <Tooltip {...args}>
      <Button>Save</Button>
    </Tooltip>
  ),
}

// The next tooltip of a group opens at once.
export const Group: Story = {
  render: () => (
    <TooltipGroup>
      <Flex gap={2}>
        <Tooltip title="Bold">
          <Button>B</Button>
        </Tooltip>
        <Tooltip title="Italic">
          <Button>I</Button>
        </Tooltip>
      </Flex>
    </TooltipGroup>
  ),
}
