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
import { buttonColorTokens } from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
import { Table } from './Table'
import { TableHead } from './TableHead'
import { TableBody } from './TableBody'
import { TableCell } from './TableCell'
import { TableRow } from './TableRow'

const deployments = [
  { service: 'web', region: 'fra1', latency: 42 },
  { service: 'api', region: 'fra1', latency: 87 },
  { service: 'worker', region: 'iad1', latency: 213 },
]

const meta: Meta = {
  title: 'Theme/Table/TableRow',
  component: storyComponent(TableRow),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'isHoverable',
        'isSelected',
        'color',
        'bg',
        'borderColor',
        'p',
        'm',
        'border',
        'borderWidth',
        'borderStyle',
      ],
    },
  },
  argTypes: {
    isHoverable: {
      control: 'boolean',
      description: 'Shades the row on hover with `theme.palette[color].light`.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    isSelected: {
      control: 'boolean',
      description: 'Fills the row with `theme.palette[color].dark` + contrast text.',
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description:
        'Palette color for the hover/selected shading - resolves against `theme.palette`.',
      table: { category: 'Visual', defaultValue: { summary: 'primary' } },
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

// Controls apply to every body row so the effect is visible across the table.
export const Default: Story = {
  args: { isHoverable: true },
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
            h(TableRow, { key: row.service, ...args }, () => [
              h(TableCell, null, () => row.service),
              h(TableCell, null, () => row.region),
              h(TableCell, { align: 'right' }, () => row.latency),
            ])
          )
        ),
      ]),
  }),
}

export const States: Story = {
  render: () => ({
    render: () =>
      h(Table, null, () => [
        h(TableHead, null, () =>
          h(TableRow, null, () => [
            h(TableCell, null, () => 'State'),
            h(TableCell, null, () => 'Service'),
            h(TableCell, { align: 'right' }, () => 'Latency (ms)'),
          ])
        ),
        h(TableBody, null, () => [
          h(TableRow, null, () => [
            h(TableCell, null, () => 'default'),
            h(TableCell, null, () => 'web'),
            h(TableCell, { align: 'right' }, () => '42'),
          ]),
          h(TableRow, { isHoverable: true }, () => [
            h(TableCell, null, () => 'isHoverable'),
            h(TableCell, null, () => 'api'),
            h(TableCell, { align: 'right' }, () => '87'),
          ]),
          h(TableRow, { isSelected: true }, () => [
            h(TableCell, null, () => 'isSelected'),
            h(TableCell, null, () => 'worker'),
            h(TableCell, { align: 'right' }, () => '213'),
          ]),
        ]),
      ]),
  }),
}
