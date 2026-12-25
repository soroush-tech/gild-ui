import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import type { MenuItemData } from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'
import { tabArgs, tabArgTypes, tabControls } from '@gild-ui/shared/stories/Tab'
import { Icon, icons, type IconName } from '#src/Icon'
import { Tabs } from '../Tabs'
import { Tab } from './Tab'

// The icon control picks one by name; the tab is given that icon, at the small size.
const iconNames = Object.keys(icons) as IconName[]
const iconMapping = {
  none: undefined,
  ...Object.fromEntries(
    iconNames.map((name) => [name, <Icon key={name} name={name} size="sm" color="inherit" />])
  ),
}

const meta: Meta<typeof Tab> = {
  title: 'Theme/Tabs/Tab',
  component: Tab,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabControls },
  },
  args: { ...tabArgs, value: 'canvas', label: 'Canvas' },
  argTypes: {
    ...tabArgTypes,
    label: { ...tabArgTypes.label, description: "The tab's label." },
    icon: {
      ...tabArgTypes.icon,
      options: ['none', ...iconNames],
      mapping: iconMapping,
      description: "The tab's icon - yours, at the size you give it; here one by name, small.",
    },
  },
}

export default meta
type Story = StoryObj<typeof Tab>

// A tab only makes sense in a row - the story's tab sits first, its neighbour fixed.
export const Default: Story = {
  render: (args) => (
    <Tabs aria-label="Views" defaultValue="canvas" variant="boxed">
      <Tab {...args} />
      <Tab value="system" label="Design system" />
    </Tabs>
  ),
}

const canvasActions: MenuItemData[] = [
  { value: 'rename', label: 'Rename...' },
  { value: 'duplicate', label: 'Duplicate' },
  { type: 'divider' },
  { value: 'close', label: 'Close' },
]

// The tab's own menu: from its button beside it, the pointer's, or from the focused tab with
// Shift+F10 or the context-menu key (a long press on a phone). The row draws it after the tablist,
// which owns tabs alone; here it is opened from the keyboard.
export const ContextMenu: Story = {
  args: { contextMenuLabel: 'Canvas actions' },
  render: (args) => (
    <Tabs aria-label="Views" defaultValue="canvas" variant="boxed" size="sm">
      <Tab {...args} contextMenuItems={canvasActions} />
      <Tab value="system" label="Design system" />
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    canvas.getByRole('tab', { name: 'Canvas' }).focus()
    await userEvent.keyboard('{Shift>}{F10}{/Shift}')
    await expect(await canvas.findByRole('menu', { name: 'Canvas actions' })).toBeVisible()
  },
}
