import type { Args, Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { tabListCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet } from '..'
import { tabListArgTypes, tabListControls, tabsArgs } from '@gild-ui/shared/stories/Tabs'
import { exampleArgs, exampleChildren, storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { View } from '../View'
import { Tab } from './Tab'
import { TabContext } from './TabContext'
import { TabPanel } from './TabPanel'
import { TabList } from './TabList'

// A TabList takes every Tabs prop but the value, which its TabContext holds - the same controls.
const resizable = StyleSheet.create({ horizontal: { resize: 'horizontal' } })

const panelValues = ['layers', 'assets', 'components', 'tokens', 'history']

const meta: Meta = {
  title: 'Theme/Tabs/TabList',
  component: storyComponent(TabList),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabListControls },
  },
  args: { ...exampleArgs(tabListCatalog.example), ...tabsArgs },
  argTypes: tabListArgTypes,
}

export default meta
type Story = StoryObj

/** The story's TabList: its args as props, the catalog's tabs (`children`) as its default slot. */
const argsTabList = (args: Args) => {
  const { children, ...props } = args
  return h(TabList, props, () => exampleChildren(children))
}

const layersAndAssets = () => [
  h(TabPanel, { value: 'layers', p: 2 }, () => h(Typography, null, () => 'Layers of the page.')),
  h(TabPanel, { value: 'assets', p: 2 }, () => h(Typography, null, () => "The page's assets.")),
]

// The TabContext holds the value; the TabList shows it, and links each tab to its panel.
export const Default: Story = {
  render: (args: Args) => ({
    render: () =>
      h(TabContext, { defaultValue: 'layers' }, () => [argsTabList(args), ...layersAndAssets()]),
  }),
}

// Down a column, the panels beside it: the list and its panels sit apart, linked by the context.
export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args: Args) => ({
    render: () =>
      h(TabContext, { defaultValue: 'layers' }, () =>
        h(Flex, { flexDirection: 'row', gap: 2 }, () => [argsTabList(args), ...layersAndAssets()])
      ),
  }),
}

const panelTabs = () =>
  panelValues.map((value) =>
    h(Tab, { key: value, value, label: value[0].toUpperCase() + value.slice(1) })
  )

const panelOf = (value: string) =>
  h(TabPanel, { key: value, value, p: 2 }, () => h(Typography, null, () => `The ${value} panel.`))

// More tabs than fit: they go to a menu, and choosing one there still shows its panel.
export const OverflowMenu: Story = {
  args: { overflowBehavior: 'menu', overflowLabel: 'More panels' },
  render: (args: Args) => ({
    render: () => {
      const { children: _children, ...props } = args
      return h(TabContext, { defaultValue: 'layers' }, () => [
        h(
          View,
          { width: '18rem', maxWidth: '100%', overflow: 'hidden', style: resizable.horizontal },
          () => h(TabList, props, panelTabs)
        ),
        ...panelValues.map((value) => panelOf(value)),
      ])
    },
  }),
}
