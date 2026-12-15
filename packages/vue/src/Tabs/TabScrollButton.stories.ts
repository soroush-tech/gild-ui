import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { tabScrollButtonCatalog } from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import {
  tabScrollButtonArgs,
  tabScrollButtonArgTypes,
  tabScrollButtonControls,
} from '@gild-ui/shared/stories/TabScrollButton'
import { TabScrollButton } from './TabScrollButton'

const meta: Meta = {
  title: 'Theme/Tabs/TabScrollButton',
  component: storyComponent(TabScrollButton),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabScrollButtonControls },
  },
  args: { ...exampleArgs(tabScrollButtonCatalog.example), ...tabScrollButtonArgs },
  argTypes: tabScrollButtonArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {}
