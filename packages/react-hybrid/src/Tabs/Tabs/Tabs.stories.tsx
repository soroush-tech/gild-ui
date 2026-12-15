import type { Meta, StoryObj } from '@storybook/react-vite'
import { tabsArgs, tabsArgTypes, tabsControls } from '@gild-ui/shared/stories/Tabs'
import { View } from '../../View'
import { Tab } from '../Tab'
import { Tabs } from './Tabs'

const meta: Meta<typeof Tabs> = {
  title: 'Theme/Tabs/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabsControls },
  },
  args: { ...tabsArgs, 'aria-label': 'Views', defaultValue: 'canvas' },
  argTypes: tabsArgTypes,
}

export default meta
type Story = StoryObj<typeof Tabs>

export const Default: Story = {
  render: (args) => (
    <Tabs {...args}>
      <Tab value="canvas" label="Canvas" />
      <Tab value="system" label="Design system" />
      <Tab value="history" label="History" />
      <Tab value="archive" label="Archive" disabled />
    </Tabs>
  ),
}

// More tabs than the row holds: it scrolls, or on the web lists the rest in a menu.
export const Overflow: Story = {
  args: { overflowBehavior: 'menu', overflowLabel: 'More tabs' },
  render: (args) => (
    <View width="20rem" maxWidth="100%">
      <Tabs {...args}>
        {['Canvas', 'Layers', 'Assets', 'History', 'Comments', 'Archive'].map((label) => (
          <Tab key={label} value={label.toLowerCase()} label={label} />
        ))}
      </Tabs>
    </View>
  ),
}

export const Closable: Story = {
  args: { variant: 'enclosed' },
  render: (args) => (
    <Tabs {...args} onTabClose={() => {}}>
      <Tab value="canvas" label="Canvas" closeLabel="Close Canvas" />
      <Tab value="system" label="Design system" closeLabel="Close Design system" />
    </Tabs>
  ),
}
