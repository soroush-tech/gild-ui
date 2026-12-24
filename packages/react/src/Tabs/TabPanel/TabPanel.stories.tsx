import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tab } from '../Tab'
import { TabList } from '../TabList'
import { TabContext } from '../TabContext'
import { Typography } from '@gild-ui/react-core/Typography'
import { exampleArgs } from '#src/utils/test/renderExample'
import { tabPanelCatalog } from '@gild-ui/core/catalog/entries'
import { tabPanelArgs, tabPanelArgTypes, tabPanelControls } from '@gild-ui/shared/stories/TabPanel'
import { TabPanel } from './TabPanel'

const meta: Meta<typeof TabPanel> = {
  title: 'Theme/Tabs/TabPanel',
  component: TabPanel,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabPanelControls },
  },
  args: { ...exampleArgs(tabPanelCatalog.example), ...tabPanelArgs },
  argTypes: tabPanelArgTypes,
}

export default meta
type Story = StoryObj<typeof TabPanel>

export const Default: Story = {
  render: (args) => (
    <TabContext defaultValue="layers">
      <TabList aria-label="Left panel">
        <Tab value="layers" label="Layers" />
        <Tab value="assets" label="Assets" />
      </TabList>
      <TabPanel {...args} />
      <TabPanel {...args} value="assets">
        <Typography>The page&apos;s assets.</Typography>
      </TabPanel>
    </TabContext>
  ),
}
