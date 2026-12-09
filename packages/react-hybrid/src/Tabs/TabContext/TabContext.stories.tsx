import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tab } from '../Tab'
import { TabList } from '../TabList'
import { TabPanel } from '../TabPanel'
import { TabContext } from './TabContext'

const panelValues = ['layers', 'assets', 'history']
const labelOf = (value: string) => value[0].toUpperCase() + value.slice(1)

const meta: Meta<typeof TabContext> = {
  title: 'Theme/Tabs/TabContext',
  component: TabContext,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: ['defaultValue'] },
  },
  args: { defaultValue: 'layers' },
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
type Story = StoryObj<typeof TabContext>

// The default value is only the start: changing the control starts the tabs over.
export const Default: Story = {
  render: (args) => (
    <TabContext key={String(args.defaultValue)} {...args}>
      <TabList aria-label="Panels">
        {panelValues.map((value) => (
          <Tab key={value} value={value} label={labelOf(value)} />
        ))}
      </TabList>
      {panelValues.map((value) => (
        <TabPanel key={value} value={value} p={2}>
          The {value} of the page.
        </TabPanel>
      ))}
    </TabContext>
  ),
}
