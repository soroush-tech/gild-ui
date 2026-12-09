import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { tableRowArgTypes, tableRowControls } from '@gild-ui/shared/stories/Table'
import { storyComponent } from '../testing/stories/renderExample'
import { deploymentRows, deploymentsHeadRow, threeCellRow } from '../testing/stories/tableStories'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableRow } from './TableRow'

const meta: Meta = {
  title: 'Theme/Table/TableRow',
  component: storyComponent(TableRow),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableRowControls },
  },
  argTypes: tableRowArgTypes,
}

export default meta
type Story = StoryObj

// Controls apply to every body row so the effect is visible across the table.
export const Default: Story = {
  args: { isHoverable: true },
  render: (args) => ({
    render: () =>
      h(Table, null, () => [
        h(TableHead, null, () => deploymentsHeadRow()),
        h(TableBody, null, () => deploymentRows(args)),
      ]),
  }),
}

export const States: Story = {
  render: () => ({
    render: () =>
      h(Table, null, () => [
        h(TableHead, null, () => threeCellRow(null, ['State', 'Service', 'Latency (ms)'])),
        h(TableBody, null, () => [
          threeCellRow(null, ['default', 'web', '42']),
          threeCellRow({ isHoverable: true }, ['isHoverable', 'api', '87']),
          threeCellRow({ isSelected: true }, ['isSelected', 'worker', '213']),
        ]),
      ]),
  }),
}
