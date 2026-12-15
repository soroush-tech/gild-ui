import type { Args, Meta, StoryObj } from '@storybook/vue3-vite'
import { h, ref } from 'vue'
import { tabContextCatalog } from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Tab } from './Tab'
import { TabList } from './TabList'
import { TabPanel } from './TabPanel'
import { TabContext } from './TabContext'
import type { TabValue } from './Tabs.types'

const panelValues = ['layers', 'assets', 'history']
const labelOf = (value: string) => value[0].toUpperCase() + value.slice(1)

const meta: Meta = {
  title: 'Theme/Tabs/TabContext',
  component: storyComponent(TabContext),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['defaultValue'] },
  },
  args: exampleArgs(tabContextCatalog.example),
  argTypes: {
    defaultValue: {
      control: { type: 'select' },
      options: panelValues,
      description: "The selected tab's value at first, when uncontrolled.",
      table: { category: 'Behavior', defaultValue: { summary: 'null' } },
    },
  },
}

export default meta
type Story = StoryObj

const panels = () =>
  panelValues.map((value) =>
    h(TabPanel, { key: value, value, p: 2 }, () => h(Typography, null, () => `The ${value} panel.`))
  )

const tabList = () =>
  h(TabList, { 'aria-label': 'Left panel' }, () =>
    panelValues.map((value) => h(Tab, { key: value, value, label: labelOf(value) }))
  )

// The provider draws nothing - it links the tabs to the panels it holds. Keyed by its
// defaultValue, so changing the control starts it over.
export const Default: Story = {
  render: (args: Args) => ({
    render: () =>
      h(TabContext, { key: String(args.defaultValue), defaultValue: args.defaultValue }, () => [
        tabList(),
        ...panels(),
      ]),
  }),
}

// Controlled: the value lives outside, so something else - here, a button - can choose a tab.
const controlled = (args: Args) => ({
  setup() {
    const value = ref<TabValue | null>('layers')
    return () => {
      const { children: _children, ...props } = args
      return h(Flex, { gap: 2, alignItems: 'flex-start' }, () => [
        h(
          Button,
          {
            variant: 'outlined',
            onClick: () => {
              value.value = 'history'
            },
          },
          () => 'Show history'
        ),
        h(
          TabContext,
          {
            ...props,
            value: value.value,
            onChange: (next: TabValue) => {
              value.value = next
            },
          },
          () => [tabList(), ...panels()]
        ),
      ])
    }
  },
})

export const ControlledValue: Story = {
  parameters: { controls: { include: [] } },
  render: (args: Args) => controlled(args),
}
