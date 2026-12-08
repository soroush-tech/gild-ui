import type { Args, Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type VNodeChild } from 'vue'
import { tabPanelCatalog } from '@gild-ui/core/catalog/entries'
import { p } from '../testing/stories/storiesArgs'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { backgroundTokens, borderRadiiTokens } from '../testing/stories/storiesOptions'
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
    controls: { include: ['shouldKeepMounted', 'bg', 'borderRadius', 'p'] },
  },
  args: { ...exampleArgs(tabPanelCatalog.example), shouldKeepMounted: false, p: 2 },
  argTypes: {
    shouldKeepMounted: {
      control: 'boolean',
      description: 'Keep the content mounted while the panel is hidden.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    bg: {
      control: { type: 'select' },
      options: backgroundTokens,
      description: "The panel's ground - match its tab's selectedBg.",
      table: { category: 'Visual' },
    },
    borderRadius: {
      control: { type: 'select' },
      options: borderRadiiTokens,
      description: 'Corner radius - resolves against `theme.radii`.',
      table: { category: 'Visual' },
    },
    p,
  },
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
        h(TabPanel, props as TabPanelProps, () => children as VNodeChild),
        h(TabPanel, { ...props, value: 'assets' }, () =>
          h(Typography, null, () => "The page's assets.")
        ),
      ])
    },
  }),
}
