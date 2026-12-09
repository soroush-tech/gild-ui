import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { tableSectionArgTypes, tableSectionControls } from '@gild-ui/shared/stories/Table'
import { storyComponent } from '../testing/stories/renderExample'
import { deploymentRows, deployments, deploymentsHeadRow } from '../testing/stories/tableStories'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableRow } from './TableRow'
import { TableCell } from './TableCell'
import { TableFooter } from './TableFooter'

const meta: Meta = {
  title: 'Theme/Table/TableFooter',
  component: storyComponent(TableFooter),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableSectionControls },
  },
  argTypes: tableSectionArgTypes,
}

export default meta
type Story = StoryObj

// The row of the footer: the count of services.
const totalServicesRow = () =>
  h(TableRow, null, () => [
    h(TableCell, { colspan: 2 }, () => 'Total services'),
    h(TableCell, { align: 'right' }, () => deployments.length),
  ])

export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(Table, null, () => [
        h(TableHead, null, () => deploymentsHeadRow()),
        h(TableBody, null, () => deploymentRows({ isHoverable: true })),
        h(TableFooter, args, () => totalServicesRow()),
      ]),
  }),
}
