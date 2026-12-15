import { bg, gap } from './storiesArgs'
import {
  gridAlignContentTokens,
  gridAlignItemsTokens,
  gridAutoFlowTokens,
  gridJustifyContentTokens,
  gridJustifyItemsTokens,
  spaceTokens,
} from './storiesOptions'

const MDN_GRID_URL = 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout'
const RAW_CSS = `Raw CSS string - grid layout values are structurally varied and can't be reduced to a fixed token set. See the [MDN Grid reference](${MDN_GRID_URL}) for all valid values.`

/** The docs parameter of `Grid`'s stories, on every platform. */
export const gridDocs = {
  description: {
    component: `A \`<div>\` with \`display: grid\` that extends **View**. Layout props (\`gridTemplateColumns\`, \`gridTemplateAreas\`, etc.) accept raw CSS strings - grid structures are too varied for a fixed token set. The \`gap\` prop is the exception: it resolves from \`theme.space\` like all spacing props.\n\n[MDN CSS Grid Layout reference](${MDN_GRID_URL})`,
  },
}

/** The controls the stories of `Grid` show, on every platform. */
export const gridControls: string[] = [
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
]

/** The argTypes of `Grid`'s stories, on every platform. */
export const gridArgTypes = {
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
} as const
