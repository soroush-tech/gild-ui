import type { Args, Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { tabPanelCatalog } from '@gild-ui/core/catalog/entries'
import { tabPanelArgs, tabPanelArgTypes, tabPanelControls } from '@gild-ui/shared/stories/TabPanel'
import { exampleArgs, exampleChildren, storyComponent } from '../testing/stories/renderExample'
import { Typography } from '../Typography'
import { Tab } from './Tab'
import { TabList } from './TabList'
import { TabContext } from './TabContext'
import { TabPanel } from './TabPanel'
import type { TabPanelProps } from './TabPanel.types'

const meta: Meta = {
  title: 'Theme/Tabs/TabPanel',
  component: storyComponent(TabPanel),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabPanelControls },
  },
  args: { ...exampleArgs(tabPanelCatalog.example), ...tabPanelArgs },
  argTypes: tabPanelArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args: Args) => ({
    render: () => {
      const { children, ...props } = args
      return h(TabContext, { defaultValue: 'layers' }, () => [
        h(TabList, { 'aria-label': 'Left panel' }, () => [
          h(Tab, { value: 'layers', label: 'Layers' }),
          h(Tab, { value: 'assets', label: 'Assets' }),
        ]),
        h(TabPanel, props as TabPanelProps, () => exampleChildren(children)),
        h(TabPanel, { ...props, value: 'assets' }, () =>
          h(Typography, null, () => "The page's assets.")
        ),
      ])
    },
  }),
}
