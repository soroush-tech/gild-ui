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
import {
  tableCellVariantTokens,
  tableCellAlignTokens,
  tableSizeTokens,
  tableCellPaddingTokens,
  textColorTokens,
  fontFamilyTokens,
  fontSizeIndices,
  fontWeightTokens,
  lineHeightTokens,
  letterSpacingTokens,
} from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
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
    controls: {
      include: [
        'variant',
        'align',
        'size',
        'cellPadding',
        'sortDirection',
        'hasEllipsis',
        'scope',
        'color',
        'bg',
        'borderColor',
        'fontFamily',
        'fontSize',
        'fontWeight',
        'lineHeight',
        'letterSpacing',
        'p',
        'm',
        'border',
        'borderWidth',
        'borderStyle',
        'as',
      ],
    },
  },
  argTypes: {
    as: {
      control: { type: 'select' },
      options: ['td', 'th'],
      description: 'Overrides the resolved `th` / `td` element.',
      table: { category: 'Layout', defaultValue: { summary: 'computed' } },
    },
    variant: {
      control: { type: 'select' },
      options: tableCellVariantTokens,
      description:
        'Cell type - inherited from the enclosing section (`TableHead`/`TableBody`/`TableFooter`), overridable per cell. `head` renders `<th scope="col">`.',
      table: { category: 'Behavior' },
    },
    align: {
      control: { type: 'select' },
      options: tableCellAlignTokens,
      description: 'Text alignment of the cell content. Numbers should be right-aligned.',
      table: { category: 'Layout', defaultValue: { summary: 'inherit' } },
    },
    size: {
      control: { type: 'select' },
      options: tableSizeTokens,
      description: 'Cell density - inherited from the `Table`, overridable per cell.',
      table: { category: 'Layout' },
    },
    cellPadding: {
      control: { type: 'select' },
      options: tableCellPaddingTokens,
      description: 'Padding mode - inherited from the `Table`. `none` zeroes padding.',
      table: { category: 'Layout' },
    },
    sortDirection: {
      control: { type: 'select' },
      options: ['asc', 'desc'],
      description: 'Sets `aria-sort` on the cell - pair with `TableSortLabel` for the control.',
      table: { category: 'Behavior' },
    },
    hasEllipsis: {
      control: 'boolean',
      description:
        "Truncates overflowing text with an ellipsis - inherits the `Table`'s `hasEllipsis`. Needs a constrained width (e.g. `maxWidth`) to kick in.",
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    scope: {
      control: 'text',
      description:
        'Native scope attribute - defaults to `col` on header cells for screen-reader navigation.',
      table: { category: 'Behavior' },
    },
    color: {
      control: { type: 'select' },
      options: textColorTokens,
      description: 'Text color - resolves against `theme.text`.',
      table: { category: 'Visual' },
    },
    bg,
    borderColor,
    fontFamily: {
      control: { type: 'select' },
      options: fontFamilyTokens,
      description: 'Font family - resolves against `theme.fonts`.',
      table: { category: 'Typography' },
    },
    fontSize: {
      control: { type: 'select' },
      options: fontSizeIndices,
      description: 'Font size index - resolves against `theme.fontSizes`.',
      table: { category: 'Typography' },
    },
    fontWeight: {
      control: { type: 'select' },
      options: fontWeightTokens,
      description: 'Font weight - resolves against `theme.fontWeights`.',
      table: { category: 'Typography' },
    },
    lineHeight: {
      control: { type: 'select' },
      options: lineHeightTokens,
      description: 'Line height - resolves against `theme.lineHeights`.',
      table: { category: 'Typography' },
    },
    letterSpacing: {
      control: { type: 'select' },
      options: letterSpacingTokens,
      description: 'Letter spacing - resolves against `theme.letterSpacings`.',
      table: { category: 'Typography' },
    },
    p,
    m,
    border,
    borderWidth,
    borderStyle,
  },
}

export default meta
type Story = StoryObj

const deployments = [
  { service: 'web', region: 'fra1', latency: 42 },
  { service: 'api', region: 'fra1', latency: 87 },
  { service: 'worker', region: 'iad1', latency: 213 },
]

// Controls apply to every cell - head and body - so the effect is visible table-wide.
export const Default: Story = {
  render: (args) => ({
    render: () =>
      h(Table, null, () => [
        h(TableHead, null, () =>
          h(TableRow, null, () => [
            h(TableCell, args, () => 'Service'),
            h(TableCell, args, () => 'Region'),
            h(TableCell, { align: 'right', ...args }, () => 'Latency (ms)'),
          ])
        ),
        h(TableBody, null, () =>
          deployments.map((row) =>
            h(TableRow, { key: row.service }, () => [
              h(TableCell, args, () => row.service),
              h(TableCell, args, () => row.region),
              h(TableCell, { align: 'right', ...args }, () => row.latency),
            ])
          )
        ),
      ]),
  }),
}

export const Densities: Story = {
  render: () => ({
    render: () =>
      h(Table, null, () =>
        h(TableBody, null, () =>
          (['sm', 'md', 'lg'] as const).map((size) =>
            h(TableRow, { key: size }, () => [
              h(TableCell, { size }, () => `${size} density`),
              h(TableCell, { size, align: 'right' }, () => '42'),
            ])
          )
        )
      ),
  }),
}
