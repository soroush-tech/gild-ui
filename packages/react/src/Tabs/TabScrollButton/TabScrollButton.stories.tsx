import type { Meta, StoryObj } from '@storybook/react-vite'
import { exampleArgs } from '../../utils/test/renderExample'
import { tabScrollButtonCatalog } from '@gild-ui/core/catalog/entries'
import {
  tabScrollButtonArgs,
  tabScrollButtonArgTypes,
  tabScrollButtonControls,
} from '@gild-ui/shared/stories/TabScrollButton'
import { TabScrollButton } from './TabScrollButton'

const meta: Meta<typeof TabScrollButton> = {
  title: 'Theme/Tabs/TabScrollButton',
  component: TabScrollButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tabScrollButtonControls },
  },
  args: { ...exampleArgs(tabScrollButtonCatalog.example), ...tabScrollButtonArgs },
  argTypes: tabScrollButtonArgTypes,
}

export default meta
type Story = StoryObj<typeof TabScrollButton>

export const Default: Story = {}
