import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type Component } from 'vue'
import { menuDividerCatalog } from '@gild-ui/core/catalog/entries'
import { StyleSheet } from '..'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import { MenuItem } from '../MenuItem'
import { Paper } from '../Paper'
import { MenuList } from './MenuList'
import { MenuDivider } from './MenuDivider'

const sheet = StyleSheet.create({ paper: { width: 220 } })

const meta: Meta = {
  title: 'Theme/Menu/MenuDivider',
  component: storyComponent(MenuDivider),
  tags: ['autodocs'],
  args: exampleArgs(menuDividerCatalog.example),
  parameters: {
    layout: 'padded',
    controls: { include: [] },
  },
  decorators: [
    (story: () => Component) => ({
      render: () =>
        h(Paper, { elevation: 8, p: 0, borderRadius: 'sm', style: sheet.paper }, () =>
          h(MenuList, { 'aria-label': 'Edit' }, () => [
            h(MenuItem, null, () => 'Cut'),
            h(MenuItem, null, () => 'Copy'),
            h(story()),
            h(MenuItem, null, () => 'Select all'),
          ])
        ),
    }),
  ],
}

export default meta
type Story = StoryObj

export const Default: Story = {}
