import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { tableCellArgTypes, tableCellControls } from '@gild-ui/shared/stories/Table'
import { storyComponent } from '../testing/stories/renderExample'
import { deploymentRows, deploymentsHeadRow } from '../testing/stories/tableStories'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableRow } from './TableRow'
import { TableCell } from './TableCell'

const meta: Meta = {
  title: 'Theme/Table/TableCell',
  component: storyComponent(TableCell),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableCellControls },
  },
  argTypes: tableCellArgTypes,
}

export default meta
type Story = StoryObj

// Controls apply to every cell - head and body - so the effect is visible table-wide.
export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(Table, null, () => [
        h(TableHead, null, () => deploymentsHeadRow(args)),
        h(TableBody, null, () => deploymentRows({}, args)),
      ]),
  }),
}

// A row of one density.
const densityRow = (size: 'sm' | 'md' | 'lg') =>
  h(TableRow, { key: size }, () => [
    h(TableCell, { size }, () => `${size} density`),
    h(TableCell, { size, align: 'right' }, () => '42'),
  ])

export const Densities: Story = {
  render: () => ({
    render: () =>
      h(Table, null, () =>
        h(TableBody, null, () => (['sm', 'md', 'lg'] as const).map((size) => densityRow(size)))
      ),
  }),
}
