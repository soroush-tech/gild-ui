import type { Args, Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type VNode } from 'vue'
import { tabListCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet } from '..'
import {
  p,
  tabsAriaLabel,
  tabsBg,
  tabsColor,
  tabsFullWidth,
  tabsHasDivider,
  tabsHasVisibleScrollbar,
  tabsIsCentered,
  tabsOrientation,
  tabsOverflowBehavior,
  tabsOverflowLabel,
  tabsScrollButtons,
  tabsSelectedBg,
  tabsShouldSelectOnFocus,
  tabsShouldShowScrollButtonsOnMobile,
  tabsSize,
  tabsTextColor,
  tabsVariant,
} from '../testing/stories/storiesArgs'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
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
    controls: {
      include: [
        'variant',
        'orientation',
        'color',
        'textColor',
        'size',
        'fullWidth',
        'isCentered',
        'shouldSelectOnFocus',
        'overflowBehavior',
        'overflowLabel',
        'scrollButtons',
        'shouldShowScrollButtonsOnMobile',
        'hasVisibleScrollbar',
        'hasDivider',
        'bg',
        'selectedBg',
        'aria-label',
        'p',
      ],
    },
  },
  args: {
    ...exampleArgs(tabListCatalog.example),
    variant: 'underline',
    orientation: 'horizontal',
    color: 'primary',
    size: 'md',
    fullWidth: false,
    isCentered: false,
    shouldSelectOnFocus: false,
  },
  argTypes: {
    variant: tabsVariant,
    orientation: tabsOrientation,
    color: tabsColor,
    textColor: tabsTextColor,
    size: tabsSize,
    fullWidth: tabsFullWidth,
    isCentered: tabsIsCentered,
    shouldSelectOnFocus: tabsShouldSelectOnFocus,
    overflowBehavior: tabsOverflowBehavior,
    overflowLabel: tabsOverflowLabel,
    scrollButtons: tabsScrollButtons,
    shouldShowScrollButtonsOnMobile: tabsShouldShowScrollButtonsOnMobile,
    hasVisibleScrollbar: tabsHasVisibleScrollbar,
    hasDivider: tabsHasDivider,
    bg: tabsBg,
    selectedBg: tabsSelectedBg,
    'aria-label': tabsAriaLabel,
    p,
  },
}

export default meta
type Story = StoryObj

/** The story's TabList: its args as props, the catalog's tabs (`children`) as its default slot. */
const argsTabList = (args: Args) => {
  const { children, ...props } = args
  return h(TabList, props, () => children as VNode[])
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
          () =>
            h(TabList, props, () =>
              panelValues.map((value) =>
                h(Tab, { key: value, value, label: value[0].toUpperCase() + value.slice(1) })
              )
            )
        ),
        ...panelValues.map((value) =>
          h(TabPanel, { key: value, value, p: 2 }, () =>
            h(Typography, null, () => `The ${value} panel.`)
          )
        ),
      ])
    },
  }),
}
