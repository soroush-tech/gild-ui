import type { Meta, StoryObj } from '@storybook/react-vite'
import { tableCellArgTypes, tableCellControls } from '@gild-ui/shared/stories/Table'
import { Table } from '../Table'
import { TableHead } from '../TableHead'
import { TableBody } from '../TableBody'
import { TableRow } from '../TableRow'
import { TableCell } from './TableCell'

const meta: Meta<typeof TableCell> = {
  title: 'Theme/Table/TableCell',
  component: TableCell,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableCellControls },
  },
  argTypes: tableCellArgTypes,
}

export default meta
type Story = StoryObj<typeof TableCell>

const deployments = [
  { service: 'web', region: 'fra1', latency: 42 },
  { service: 'api', region: 'fra1', latency: 87 },
  { service: 'worker', region: 'iad1', latency: 213 },
]

// Controls apply to every cell - head and body - so the effect is visible table-wide.
export const Default: Story = {
  render: (args) => (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell {...args}>Service</TableCell>
          <TableCell {...args}>Region</TableCell>
          <TableCell align="right" {...args}>
            Latency (ms)
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {deployments.map((row) => (
          <TableRow key={row.service}>
            <TableCell {...args}>{row.service}</TableCell>
            <TableCell {...args}>{row.region}</TableCell>
            <TableCell align="right" {...args}>
              {row.latency}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
}

export const Densities: Story = {
  render: () => (
    <Table>
      <TableBody>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <TableRow key={size}>
            <TableCell size={size}>{size} density</TableCell>
            <TableCell size={size} align="right">
              42
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
}
