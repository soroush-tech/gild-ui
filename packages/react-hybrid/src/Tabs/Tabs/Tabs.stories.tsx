import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import type { MenuItemData } from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'
import { tabsArgs, tabsArgTypes, tabsControls } from '@gild-ui/shared/stories/Tabs'
import { View } from '#src/View'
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

const tabActions: MenuItemData[] = [
  { value: 'rename', label: 'Rename...' },
  { value: 'duplicate', label: 'Duplicate' },
]

// A tab with a menu of its own keeps it in the menu of the tabs that don't fit, as the submenu of its
// row: Right, Enter or the pointer opens it, its first row chooses the tab and its actions follow.
export const OverflowWithTabMenus: Story = {
  args: { overflowBehavior: 'menu', overflowLabel: 'More tabs' },
  render: (args) => (
    <View width="20rem" maxWidth="100%">
      <Tabs {...args}>
        {['Canvas', 'Layers', 'Assets', 'History', 'Comments', 'Archive'].map((label) => (
          <Tab
            key={label}
            value={label.toLowerCase()}
            label={label}
            contextMenuItems={tabActions}
            contextMenuLabel={`${label} actions`}
          />
        ))}
      </Tabs>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    await userEvent.click(await page.findByRole('button', { name: 'More tabs' }))
    const [row] = await page.findAllByRole('menuitem', { name: 'Archive' })
    row?.focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(await page.findByRole('menu', { name: 'Archive' })).toBeVisible()
  },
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

// With `shouldAnnounceClose` the close buttons stay the pointer's on the web, and a closable tab's menu
// ends with a Close row named by its `closeLabel`: Shift+F10 on the focused tab, then Close.
export const ClosableAnnounced: Story = {
  args: { variant: 'enclosed', shouldAnnounceClose: true },
  render: (args) => (
    <Tabs {...args} onTabClose={() => {}}>
      <Tab value="canvas" label="Canvas" closeLabel="Close Canvas" />
      <Tab value="system" label="Design system" closeLabel="Close Design system" />
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    page.getByRole('tab', { name: 'Canvas' }).focus()
    await userEvent.keyboard('{Shift>}{F10}{/Shift}')
    await expect(await page.findByRole('menuitem', { name: 'Close Canvas' })).toBeVisible()
  },
}
