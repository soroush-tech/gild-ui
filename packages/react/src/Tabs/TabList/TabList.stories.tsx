import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flex } from '@gild-ui/react-core/Flex'
import { StyleSheet } from '@gild-ui/react-core/style/styled'
import { Typography } from '@gild-ui/react-core/Typography'
import { View } from '@gild-ui/react-core/View'
import { exampleArgs } from '#src/utils/test/renderExample'
import { Tab } from '../Tab'
import { TabContext } from '../TabContext'
import { TabPanel } from '../TabPanel'
import { tabListCatalog } from '@gild-ui/core/catalog/entries'
import { tabListArgTypes, tabListControls, tabsArgs } from '@gild-ui/shared/stories/Tabs'
import { TabList } from './TabList'

// A TabList takes every Tabs prop but the value, which its TabContext holds - the same controls.
const resizable = StyleSheet.create({ horizontal: { resize: 'horizontal' } })

const panelValues = ['layers', 'assets', 'components', 'tokens', 'history']

const meta: Meta<typeof TabList> = {
  title: 'Theme/Tabs/TabList',
  component: TabList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabListControls },
  },
  args: { ...exampleArgs(tabListCatalog.example), ...tabsArgs },
  argTypes: tabListArgTypes,
}

export default meta
type Story = StoryObj<typeof TabList>

// The TabContext holds the value; the TabList shows it, and links each tab to its panel.
export const Default: Story = {
  render: (args) => (
    <TabContext defaultValue="layers">
      <TabList {...args} />
      <TabPanel value="layers" p={2}>
        <Typography>Layers of the page.</Typography>
      </TabPanel>
      <TabPanel value="assets" p={2}>
        <Typography>The page&apos;s assets.</Typography>
      </TabPanel>
    </TabContext>
  ),
}

// Down a column, the panels beside it: the list and its panels sit apart, linked by the context.
export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <TabContext defaultValue="layers">
      <Flex flexDirection="row" gap={2}>
        <TabList {...args} />
        <TabPanel value="layers" p={2}>
          <Typography>Layers of the page.</Typography>
        </TabPanel>
        <TabPanel value="assets" p={2}>
          <Typography>The page&apos;s assets.</Typography>
        </TabPanel>
      </Flex>
    </TabContext>
  ),
}

// More tabs than fit: they go to a menu, and choosing one there still shows its panel.
export const OverflowMenu: Story = {
  args: { overflowBehavior: 'menu', overflowLabel: 'More panels' },
  render: (args) => (
    <TabContext defaultValue="layers">
      <View width="18rem" maxWidth="100%" overflow="hidden" style={resizable.horizontal}>
        <TabList {...args}>
          {panelValues.map((value) => (
            <Tab key={value} value={value} label={value[0].toUpperCase() + value.slice(1)} />
          ))}
        </TabList>
      </View>
      {panelValues.map((value) => (
        <TabPanel key={value} value={value} p={2}>
          <Typography>The {value} panel.</Typography>
        </TabPanel>
      ))}
    </TabContext>
  ),
}
