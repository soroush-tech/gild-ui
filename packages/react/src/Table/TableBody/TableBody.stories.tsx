import type { Meta, StoryObj } from '@storybook/react-vite'
import { tableSectionArgTypes, tableSectionControls } from '@gild-ui/shared/stories/Table'
import { Table } from '../Table'
import { TableHead } from '../TableHead'
import { TableRow } from '../TableRow'
import { TableCell } from '../TableCell'
import { TableBody } from './TableBody'

const deployments = [
  { service: 'web', region: 'fra1', latency: 42 },
  { service: 'api', region: 'fra1', latency: 87 },
  { service: 'worker', region: 'iad1', latency: 213 },
]

const meta: Meta<typeof TableBody> = {
  title: 'Theme/Table/TableBody',
  component: TableBody,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { include: tableSectionControls },
  },
  argTypes: tableSectionArgTypes,
}

export default meta
type Story = StoryObj<typeof TableBody>

export const Default: Story = {
  render: (args) => (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Service</TableCell>
          <TableCell>Region</TableCell>
          <TableCell align="right">Latency (ms)</TableCell>
        </TableRow>
      </TableHead>
      <TableBody {...args}>
        {deployments.map((row) => (
          <TableRow key={row.service} isHoverable>
            <TableCell>{row.service}</TableCell>
            <TableCell>{row.region}</TableCell>
            <TableCell align="right">{row.latency}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
}
