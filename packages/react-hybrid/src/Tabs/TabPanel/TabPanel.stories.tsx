import type { Meta, StoryObj } from '@storybook/react-vite'
import { tabPanelArgs, tabPanelArgTypes, tabPanelControls } from '@gild-ui/shared/stories/TabPanel'
import { TabContext } from '../TabContext'
import { TabPanel } from './TabPanel'

const meta: Meta<typeof TabPanel> = {
  title: 'Theme/Tabs/TabPanel',
  component: TabPanel,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabPanelControls },
  },
  args: { ...tabPanelArgs, value: 'layers', bg: 'paper' },
  argTypes: tabPanelArgTypes,
}

export default meta
type Story = StoryObj<typeof TabPanel>

// A panel shows only in a TabContext that selects it.
export const Default: Story = {
  render: (args) => (
    <TabContext defaultValue="layers">
      <TabPanel {...args}>The layers of the page.</TabPanel>
    </TabContext>
  ),
}
