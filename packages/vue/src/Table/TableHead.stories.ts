import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { tableSectionArgTypes, tableSectionControls } from '@gild-ui/shared/stories/Table'
import { storyComponent } from '../testing/stories/renderExample'
import { deploymentRows, deploymentsHeadRow } from '../testing/stories/tableStories'
import { Table } from './Table'
import { TableBody } from './TableBody'
import { TableHead } from './TableHead'

const meta: Meta = {
  title: 'Theme/Table/TableHead',
  component: storyComponent(TableHead),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableSectionControls },
  },
  argTypes: tableSectionArgTypes,
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(Table, null, () => [
        h(TableHead, args, () => deploymentsHeadRow()),
        h(TableBody, null, () => deploymentRows({ isHoverable: true })),
      ]),
  }),
}
