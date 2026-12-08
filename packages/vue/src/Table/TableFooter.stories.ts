import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import {
  bg,
  p,
  m,
  border,
  borderWidth,
  borderStyle,
  borderColor,
} from '../testing/stories/storiesArgs'
import { textColorTokens } from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableRow } from './TableRow'
import { TableCell } from './TableCell'
import { TableFooter } from './TableFooter'

const deployments = [
  { service: 'web', region: 'fra1', latency: 42 },
  { service: 'api', region: 'fra1', latency: 87 },
  { service: 'worker', region: 'iad1', latency: 213 },
]

const meta: Meta = {
  title: 'Theme/Table/TableFooter',
  component: storyComponent(TableFooter),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: ['color', 'bg', 'borderColor', 'p', 'm', 'border', 'borderWidth', 'borderStyle'],
    },
  },
  argTypes: {
    color: {
      control: { type: 'select' },
      options: textColorTokens,
      description: 'Text color - resolves against `theme.text`.',
      table: { category: 'Visual' },
    },
    bg,
    borderColor,
    p,
    m,
    border,
    borderWidth,
    borderStyle,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(Table, null, () => [
        h(TableHead, null, () =>
          h(TableRow, null, () => [
            h(TableCell, null, () => 'Service'),
            h(TableCell, null, () => 'Region'),
            h(TableCell, { align: 'right' }, () => 'Latency (ms)'),
          ])
        ),
        h(TableBody, null, () =>
          deployments.map((row) =>
            h(TableRow, { key: row.service, isHoverable: true }, () => [
              h(TableCell, null, () => row.service),
              h(TableCell, null, () => row.region),
              h(TableCell, { align: 'right' }, () => row.latency),
            ])
          )
        ),
        h(TableFooter, args, () =>
          h(TableRow, null, () => [
            h(TableCell, { colspan: 2 }, () => 'Total services'),
            h(TableCell, { align: 'right' }, () => deployments.length),
          ])
        ),
      ]),
  }),
}
