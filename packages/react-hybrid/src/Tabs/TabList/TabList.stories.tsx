import type { Meta, StoryObj } from '@storybook/react-vite'
import { tabListArgTypes, tabListControls, tabsArgs } from '@gild-ui/shared/stories/Tabs'
import { Tab } from '../Tab'
import { TabContext } from '../TabContext'
import { TabPanel } from '../TabPanel'
import { TabList } from './TabList'

const meta: Meta<typeof TabList> = {
  title: 'Theme/Tabs/TabList',
  component: TabList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabListControls },
  },
  args: { ...tabsArgs, 'aria-label': 'Panels' },
  argTypes: tabListArgTypes,
}

export default meta
type Story = StoryObj<typeof TabList>

export const Default: Story = {
  render: (args) => (
    <TabContext defaultValue="layers">
      <TabList {...args}>
        <Tab value="layers" label="Layers" />
        <Tab value="assets" label="Assets" />
      </TabList>
      <TabPanel value="layers" p={2}>
        The layers of the page.
      </TabPanel>
      <TabPanel value="assets" p={2}>
        The assets of the page.
      </TabPanel>
    </TabContext>
  ),
}
