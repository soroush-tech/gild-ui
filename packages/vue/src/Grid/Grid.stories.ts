import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import { StyleSheet } from '..'
import { bg, gap } from '../testing/stories/storiesArgs'
import {
  gridAlignContentTokens,
  gridAlignItemsTokens,
  gridAutoFlowTokens,
  gridJustifyContentTokens,
  gridJustifyItemsTokens,
  spaceTokens,
} from '../testing/stories/storiesOptions'
import { storyComponent } from '../testing/stories/renderExample'
import { Flex } from '../Flex'
import { View } from '../View'
import { Typography } from '../Typography'
import { Grid } from './Grid'

const Cell = ({ label }: { label: string }) =>
  h(
    Flex,
    { p: 2, bg: 'secondary', borderRadius: 'sm', alignItems: 'center', justifyContent: 'center' },
    () => label
  )

const MDN_GRID_URL = 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout'
const RAW_CSS = `Raw CSS string - grid layout values are structurally varied and can't be reduced to a fixed token set. See the [MDN Grid reference](${MDN_GRID_URL}) for all valid values.`

const areas = StyleSheet.create({
  header: { gridArea: 'header' },
  sidebar: { gridArea: 'sidebar' },
  content: { gridArea: 'content' },
  footer: { gridArea: 'footer' },
})

const meta: Meta = {
  title: 'Theme/Grid',
  component: storyComponent(Grid),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `A \`<div>\` with \`display: grid\` that extends **View**. Layout props (\`gridTemplateColumns\`, \`gridTemplateAreas\`, etc.) accept raw CSS strings - grid structures are too varied for a fixed token set. The \`gap\` prop is the exception: it resolves from \`theme.space\` like all spacing props.\n\n[MDN CSS Grid Layout reference](${MDN_GRID_URL})`,
      },
    },
    controls: {
      include: [
        'gridTemplateColumns',
        'gridTemplateRows',
        'gridTemplateAreas',
        'gridAutoFlow',
        'gridAutoColumns',
        'gridAutoRows',
        'gap',
        'columnGap',
        'rowGap',
        'justifyContent',
        'alignItems',
        'alignContent',
        'justifyItems',
        'p',
        'bg',
        'm',
      ],
    },
  },
  argTypes: {
    bg,
    gridTemplateColumns: {
      control: 'text',
      description: `Defines column track sizes. ${RAW_CSS}\n\n**Examples:** \`"repeat(3, 1fr)"\` · \`"200px 1fr"\` · \`"repeat(auto-fill, minmax(240px, 1fr))"\``,
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    gridTemplateRows: {
      control: 'text',
      description: `Defines row track sizes. ${RAW_CSS}\n\n**Examples:** \`"60px auto 40px"\` · \`"repeat(3, 100px)"\``,
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    gridTemplateAreas: {
      control: 'text',
      description: `Assigns named areas to grid cells using quoted row strings. ${RAW_CSS}\n\n**Example:** \`'"header header" "sidebar main"'\``,
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    gridAutoFlow: {
      control: { type: 'inline-radio' },
      options: gridAutoFlowTokens,
      description:
        'Controls the auto-placement algorithm direction. `row` fills each row before moving to the next; `column` fills each column first; `dense` backfills holes left by larger items.',
      table: { category: 'Layout', type: { summary: 'string' }, defaultValue: { summary: 'row' } },
    },
    gridAutoColumns: {
      control: 'text',
      description: `Size applied to implicitly created columns (columns not defined in \`gridTemplateColumns\`). ${RAW_CSS}\n\n**Examples:** \`"100px"\` · \`"minmax(100px, auto)"\``,
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    gridAutoRows: {
      control: 'text',
      description: `Size applied to implicitly created rows (rows not defined in \`gridTemplateRows\`). ${RAW_CSS}\n\n**Examples:** \`"80px"\` · \`"minmax(60px, auto)"\``,
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    gap: {
      ...gap,
      description:
        'Gap between all rows and columns - resolves from `theme.space`. Unlike the other grid props, this uses theme tokens (not a raw CSS string).',
    },
    columnGap: {
      control: { type: 'select' },
      options: spaceTokens,
      description:
        'Gap between columns - resolves from `theme.space`. Use when column and row gaps should differ; prefer `gap` when both axes match.',
      table: { category: 'Spacing', type: { summary: 'GapToken' }, defaultValue: { summary: '0' } },
    },
    rowGap: {
      control: { type: 'select' },
      options: spaceTokens,
      description:
        'Gap between rows - resolves from `theme.space`. Use when column and row gaps should differ; prefer `gap` when both axes match.',
      table: { category: 'Spacing', type: { summary: 'GapToken' }, defaultValue: { summary: '0' } },
    },
    justifyContent: {
      control: { type: 'select' },
      options: gridJustifyContentTokens,
      description: 'Aligns grid tracks along the inline (row) axis when there is extra space.',
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    alignItems: {
      control: { type: 'select' },
      options: gridAlignItemsTokens,
      description: 'Aligns grid items within their cell along the block (column) axis.',
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    alignContent: {
      control: { type: 'select' },
      options: gridAlignContentTokens,
      description: 'Aligns grid tracks along the block (column) axis when there is extra space.',
      table: { category: 'Layout', type: { summary: 'string' } },
    },
    justifyItems: {
      control: { type: 'select' },
      options: gridJustifyItemsTokens,
      description: 'Aligns grid items within their cell along the inline (row) axis.',
      table: { category: 'Layout', type: { summary: 'string' } },
    },
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  args: {
    gridTemplateColumns: '1fr 1fr',
    gap: 2,
  },
  render: (args) => ({
    render: () =>
      h(Grid, args, () => [
        h(Cell, { label: 'A' }),
        h(Cell, { label: 'B' }),
        h(Cell, { label: 'C' }),
        h(Cell, { label: 'D' }),
      ]),
  }),
}

const placed = {
  bg: 'backdrop',
  borderColor: 'primary',
  borderWidth: 'thin',
  borderStyle: 'solid',
  borderRadius: 'sm',
  p: 2,
} as const

export const PlacementExample: Story = {
  render: () => ({
    render: () =>
      h(
        Grid,
        {
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 1,
          gridAutoRows: 'minmax(100px, auto)',
          maxWidth: '940px',
        },
        () => [
          h(Grid, { gridColumn: '1 / 3', gridRow: '1', ...placed }, () => 'One'),
          h(Grid, { gridColumn: '2 / 4', gridRow: '1 / 3', ...placed }, () => 'Two'),
          h(Grid, { gridColumn: '1', gridRow: '2 / 5', ...placed }, () => 'Three'),
          h(Grid, { gridColumn: '3', gridRow: '3', ...placed }, () => 'Four'),
          h(Grid, { gridColumn: '2', gridRow: '4', ...placed }, () => 'Five'),
          h(Grid, { gridColumn: '3', gridRow: '4', ...placed }, () => 'Six'),
        ]
      ),
  }),
}

const cells = (length: number) =>
  Array.from({ length }, (_, i) => h(Cell, { key: i, label: String(i + 1) }))

export const ColumnRowGap: Story = {
  args: {
    gridTemplateColumns: 'repeat(3, 1fr)',
    columnGap: 4,
    rowGap: 1,
  },
  render: (args) => ({
    render: () => h(Grid, args, () => cells(6)),
  }),
}

export const ThreeColumns: Story = {
  render: () => ({
    render: () => h(Grid, { gridTemplateColumns: 'repeat(3, 1fr)', gap: 3, p: 2 }, () => cells(6)),
  }),
}

export const AutoFill: Story = {
  render: () => ({
    render: () =>
      h(Grid, { gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 2, p: 2 }, () =>
        cells(8)
      ),
  }),
}

export const NamedAreas: Story = {
  render: () => ({
    render: () =>
      h(
        Grid,
        {
          gridTemplateAreas: '"header header" "sidebar content" "footer footer"',
          gridTemplateColumns: '180px 1fr',
          gridTemplateRows: 'auto 1fr auto',
          gap: 2,
          p: 2,
          height: '300px',
        },
        () => [
          h(View, { bg: 'primary', p: 2, borderRadius: 'sm', style: areas.header }, () => 'header'),
          h(
            View,
            { bg: 'secondary', p: 2, borderRadius: 'sm', style: areas.sidebar },
            () => 'sidebar'
          ),
          h(
            View,
            { bg: 'secondary', p: 2, borderRadius: 'sm', style: areas.content },
            () => 'content'
          ),
          h(View, { bg: 'primary', p: 2, borderRadius: 'sm', style: areas.footer }, () => 'footer'),
        ]
      ),
  }),
}

export const GapScale: Story = {
  render: () => ({
    render: () =>
      h(Grid, { gridTemplateColumns: '1fr', gap: 0 }, () =>
        ([0, 0.125, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 3, 4] as const).map((g) =>
          h(View, { key: g, mb: 3 }, () => [
            h(
              Typography,
              { variant: 'caption', as: 'div', color: 'secondary', mb: 0.5 },
              () => `gap={${g}}`
            ),
            h(Grid, { gridTemplateColumns: '1fr 1fr 1fr', gap: g }, () => [
              h(Cell, { label: 'A' }),
              h(Cell, { label: 'B' }),
              h(Cell, { label: 'C' }),
            ]),
          ])
        )
      ),
  }),
}

export const AutoRows: Story = {
  render: () => ({
    render: () =>
      h(Grid, { gridTemplateColumns: '1fr', gap: 0 }, () => [
        h(
          Typography,
          { variant: 'caption', as: 'div', color: 'secondary', mb: 1 },
          () => 'Without gridAutoRows - row height follows content'
        ),
        h(Grid, { gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, mb: 4 }, () => [
          h(Cell, { label: 'short' }),
          h(
            View,
            { bg: 'secondary', borderRadius: 'sm', p: 2 },
            () => 'tall content that grows the row'
          ),
          h(Cell, { label: 'short' }),
          h(Cell, { label: 'short' }),
        ]),

        h(
          Typography,
          { variant: 'caption', as: 'div', color: 'secondary', mb: 1 },
          () => 'gridAutoRows="80px" - all rows fixed height'
        ),
        h(Grid, { gridTemplateColumns: 'repeat(4, 1fr)', gridAutoRows: '80px', gap: 2 }, () =>
          cells(8)
        ),
      ]),
  }),
}

const letters = () => ['A', 'B', 'C', 'D', 'E', 'F'].map((l) => h(Cell, { key: l, label: l }))

export const AutoFlow: Story = {
  render: () => ({
    render: () =>
      h(Grid, { gridTemplateColumns: '1fr', gap: 0 }, () => [
        h(
          Typography,
          { variant: 'caption', as: 'div', color: 'secondary', mb: 1 },
          () => 'gridAutoFlow="row" (default) - items fill row by row'
        ),
        h(
          Grid,
          { gridTemplateColumns: 'repeat(3, 1fr)', gridAutoFlow: 'row', gap: 2, mb: 4 },
          letters
        ),

        h(
          Typography,
          { variant: 'caption', as: 'div', color: 'secondary', mb: 1 },
          () => 'gridAutoFlow="column" - items fill column by column'
        ),
        h(Grid, { gridTemplateRows: 'repeat(2, 60px)', gridAutoFlow: 'column', gap: 2 }, letters),
      ]),
  }),
}

export const SpanningItems: Story = {
  render: () => ({
    render: () =>
      h(Grid, { gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }, () => [
        h(
          Grid,
          {
            gridColumn: '1 / -1',
            bg: 'primary',
            p: 2,
            borderRadius: 'sm',
            justifyContent: 'center',
          },
          () => 'gridColumn="1 / -1" - full width'
        ),
        h(Cell, { label: '1' }),
        h(Cell, { label: '2' }),
        h(Cell, { label: '3' }),
        h(
          Grid,
          {
            gridColumn: '1 / 3',
            bg: 'secondary',
            p: 2,
            borderRadius: 'sm',
            justifyContent: 'center',
          },
          () => 'gridColumn="1 / 3" - spans 2'
        ),
        h(Cell, { label: '5' }),
        h(Cell, { label: '6' }),
        h(
          Grid,
          {
            gridRow: '3 / 5',
            gridColumn: '3',
            bg: 'primary',
            p: 2,
            borderRadius: 'sm',
            justifyContent: 'center',
          },
          () => 'gridRow="3/5"'
        ),
        h(Cell, { label: '7' }),
      ]),
  }),
}

export const AsymmetricGap: Story = {
  render: () => ({
    render: () =>
      h(Grid, { gridTemplateColumns: '1fr', gap: 0 }, () => [
        h(
          Typography,
          { variant: 'caption', as: 'div', color: 'secondary', mb: 1 },
          () => 'columnGap={4} (32px) · rowGap={1} (8px)'
        ),
        h(Grid, { gridTemplateColumns: 'repeat(3, 1fr)', columnGap: 4, rowGap: 1, mb: 4 }, () =>
          cells(6)
        ),

        h(
          Typography,
          { variant: 'caption', as: 'div', color: 'secondary', mb: 1 },
          () => 'columnGap={1} · rowGap={4}'
        ),
        h(Grid, { gridTemplateColumns: 'repeat(3, 1fr)', columnGap: 1, rowGap: 4 }, () => cells(6)),
      ]),
  }),
}

export const GridAreaProp: Story = {
  render: () => ({
    render: () =>
      h(
        Grid,
        {
          gridTemplateAreas: '"header header header" "sidebar main main" "footer footer footer"',
          gridTemplateColumns: '140px 1fr 1fr',
          gridTemplateRows: '48px 1fr 40px',
          gap: 2,
          p: 2,
          height: '280px',
        },
        () =>
          (
            [
              ['header', 'primary'],
              ['sidebar', 'secondary'],
              ['main', 'secondary'],
              ['footer', 'primary'],
            ] as const
          ).map(([gridArea, color]) =>
            h(
              Grid,
              {
                key: gridArea,
                gridArea,
                bg: color,
                p: 2,
                borderRadius: 'sm',
                alignItems: 'center',
              },
              () => `gridArea="${gridArea}"`
            )
          )
      ),
  }),
}
