import {
  bg,
  border,
  borderColor,
  borderRadius,
  borderStyle,
  borderWidth,
  cursor,
  display,
  height,
  m,
  maxHeight,
  maxWidth,
  minHeight,
  minWidth,
  opacity,
  p,
  paginationCount,
  position,
  shouldShowFirstButton,
  shouldShowLastButton,
  width,
} from './storiesArgs'
import {
  buttonColorTokens,
  fontFamilyTokens,
  fontSizeIndices,
  fontWeightTokens,
  letterSpacingTokens,
  lineHeightTokens,
  tableCellAlignTokens,
  tableCellPaddingTokens,
  tableCellVariantTokens,
  tableSizeTokens,
  textColorTokens,
} from './storiesOptions'

// The story data of the table family, on every platform.

// ─── Table ───────────────────────────────────────────────────────────────────

/** The controls the stories of `Table` show, on every platform. */
export const tableControls: string[] = [
  // component
  'size',
  'cellPadding',
  'hasStickyHeader',
  'shouldHideSortIcon',
  'hasEllipsis',
  'align',
  // color
  'color',
  'bg',
  // space
  'p',
  'm',
  // layout
  'width',
  'height',
  'minWidth',
  'minHeight',
  'maxWidth',
  'maxHeight',
  'display',
  // border
  'border',
  'borderWidth',
  'borderStyle',
  'borderColor',
  'borderRadius',
]

/** The argTypes of `Table`'s stories, on every platform. */
export const tableArgTypes = {
  align: {
    control: { type: 'select' },
    options: ['left', 'right', 'center', 'justify'],
    description: 'Default text alignment for every cell - cells with `align="inherit"` follow it.',
    table: { category: 'Layout' },
  },
  size: {
    control: { type: 'select' },
    options: tableSizeTokens,
    description: 'Cell density - broadcast to descendant `TableCell`s via `TableContext`.',
    table: { category: 'Layout', defaultValue: { summary: 'md' } },
  },
  cellPadding: {
    control: { type: 'select' },
    options: tableCellPaddingTokens,
    description: 'Cell padding mode - `none` zeroes cell padding.',
    table: { category: 'Layout', defaultValue: { summary: 'normal' } },
  },
  hasStickyHeader: {
    control: 'boolean',
    description:
      'Makes header cells stick to the top of a scrolling `TableContainer` with a bounded height.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  shouldHideSortIcon: {
    control: 'boolean',
    description:
      'Hides inactive sort icons (revealed on hover/focus) - broadcast to `TableSortLabel`s via `TableContext`. Set `false` to keep them always visible (dimmed).',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  hasEllipsis: {
    control: 'boolean',
    description:
      'Truncates overflowing cell text with an ellipsis - broadcast to `TableCell`s via `TableContext`. Cells need a constrained width for the truncation to kick in.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    description:
      "Palette color for descendant rows' hover/selected shading - broadcast to `TableRow`s via `TableContext`; a row's own `color` wins.",
    table: { category: 'Visual' },
  },
  bg,
  p,
  m,
  width,
  height,
  minWidth,
  minHeight,
  maxWidth,
  maxHeight,
  display,
  border,
  borderWidth,
  borderStyle,
  borderColor,
  borderRadius,
} as const

// ─── TableHead, TableBody, TableFooter ───────────────────────────────────────

/** The controls the stories of the sections `TableHead`, `TableBody` and `TableFooter` show. */
export const tableSectionControls: string[] = [
  'color',
  'bg',
  'borderColor',
  'p',
  'm',
  'border',
  'borderWidth',
  'borderStyle',
]

/** The argTypes of the stories of the sections `TableHead`, `TableBody` and `TableFooter`. */
export const tableSectionArgTypes = {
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
} as const

// ─── TableRow ────────────────────────────────────────────────────────────────

/** The controls the stories of `TableRow` show, on every platform. */
export const tableRowControls: string[] = [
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
]

/** The argTypes of `TableRow`'s stories, on every platform. */
export const tableRowArgTypes = {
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
    description: 'Palette color for the hover/selected shading - resolves against `theme.palette`.',
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
  bg,
  borderColor,
  p,
  m,
  border,
  borderWidth,
  borderStyle,
} as const

// ─── TableCell ───────────────────────────────────────────────────────────────

/** The controls the stories of `TableCell` show, on every platform. */
export const tableCellControls: string[] = [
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
]

/** The argTypes of `TableCell`'s stories, on every platform. */
export const tableCellArgTypes = {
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
} as const

// ─── TableContainer ──────────────────────────────────────────────────────────

/** The controls the stories of `TableContainer` show, on every platform. */
export const tableContainerControls: string[] = [
  // visual
  'bg',
  'opacity',
  'cursor',
  // space
  'p',
  'm',
  // layout
  'width',
  'height',
  'minWidth',
  'minHeight',
  'maxWidth',
  'maxHeight',
  'display',
  'position',
  // border
  'border',
  'borderWidth',
  'borderStyle',
  'borderColor',
  'borderRadius',
]

/** The argTypes of `TableContainer`'s stories, on every platform. */
export const tableContainerArgTypes = {
  bg,
  opacity,
  cursor,
  p,
  m,
  width,
  height,
  minWidth,
  minHeight,
  maxWidth,
  maxHeight,
  display,
  position,
  border,
  borderWidth,
  borderStyle,
  borderColor,
  borderRadius,
} as const

// ─── TablePagination ─────────────────────────────────────────────────────────

// The paging argTypes `TablePagination` and `TablePaginationActions` both take, each with its own
// descriptions.
const pagingArgTypes = (description: { page: string; rowsPerPage: string; disabled: string }) =>
  ({
    count: paginationCount,
    page: {
      control: { type: 'number', min: 0 },
      description: description.page,
      table: { category: 'Behavior' },
    },
    rowsPerPage: {
      control: { type: 'number', min: -1 },
      description: description.rowsPerPage,
      table: { category: 'Behavior' },
    },
    disabled: {
      control: 'boolean',
      description: description.disabled,
      table: { category: 'Behavior', defaultValue: { summary: 'false' } },
    },
    shouldShowFirstButton,
    shouldShowLastButton,
  }) as const

// The cell span is `colSpan` on the web and `colspan` in Vue: each story puts its own name, with
// `tablePaginationColspan`, between the two halves below.

/** The controls the stories of `TablePagination` show before the cell span. */
export const tablePaginationControls: string[] = [
  // component
  'count',
  'page',
  'rowsPerPage',
  'rowsPerPageOptions',
  'disabled',
  'shouldShowFirstButton',
  'shouldShowLastButton',
  'rowsPerPageLabel',
]

/** The controls the stories of `TablePagination` show after the cell span. */
export const tablePaginationCellControls: string[] = [
  // inherited TableCell styling
  'size',
  'cellPadding',
  'color',
  'bg',
  'p',
  'm',
]

/** The argTypes of `TablePagination`'s stories before the cell span. */
export const tablePaginationArgTypes = {
  ...pagingArgTypes({
    page: 'Zero-based current page (controlled).',
    rowsPerPage: 'Rows per page; `-1` shows all rows (controlled).',
    disabled: 'Disables all controls.',
  }),
  rowsPerPageLabel: {
    control: 'text',
    description: 'Label for the rows-per-page selector.',
    table: { category: 'Content', defaultValue: { summary: 'Rows per page:' } },
  },
  rowsPerPageOptions: {
    control: 'object',
    description:
      'Selector options - numbers or `{ label, value }`; fewer than two hides the selector.',
    table: { category: 'Content', defaultValue: { summary: '[10, 25, 50, 100]' } },
  },
} as const

/** The argType of `TablePagination`'s cell span, under each platform's name of it. */
export const tablePaginationColspan = {
  control: { type: 'number', min: 1 },
  description: 'Spans the footer row.',
  table: { category: 'Layout', defaultValue: { summary: '1000' } },
} as const

/** The argTypes of `TablePagination`'s stories after the cell span. */
export const tablePaginationCellArgTypes = {
  size: {
    control: { type: 'select' },
    options: tableSizeTokens,
    description: 'Cell density - inherited from the `Table`, overridable here.',
    table: { category: 'Layout' },
  },
  cellPadding: {
    control: { type: 'select' },
    options: tableCellPaddingTokens,
    description: 'Padding mode - inherited from the `Table`. `none` zeroes padding.',
    table: { category: 'Layout' },
  },
  color: {
    control: { type: 'select' },
    options: textColorTokens,
    description: 'Text color - resolves against `theme.text`.',
    table: { category: 'Visual' },
  },
  bg,
  p,
  m,
} as const

// ─── TablePaginationActions ──────────────────────────────────────────────────

/** The controls the stories of `TablePaginationActions` show, on every platform. */
export const tablePaginationActionsControls: string[] = [
  'count',
  'page',
  'rowsPerPage',
  'disabled',
  'shouldShowFirstButton',
  'shouldShowLastButton',
  'size',
]

/** The argTypes of `TablePaginationActions`' stories, on every platform. */
export const tablePaginationActionsArgTypes = {
  ...pagingArgTypes({
    page: 'Zero-based current page.',
    rowsPerPage: 'Rows per page - used to derive the last page.',
    disabled: 'Disables all buttons.',
  }),
  size: {
    control: { type: 'select' },
    options: ['sm', 'md', 'lg'],
    description: 'Button density - resolves against `theme.sizes`.',
    table: { category: 'Layout', defaultValue: { summary: 'sm' } },
  },
} as const

// ─── TableSortLabel ──────────────────────────────────────────────────────────

/** The controls the stories of `TableSortLabel` show, on every platform. */
export const tableSortLabelControls: string[] = [
  'children',
  'isActive',
  'direction',
  'shouldHideSortIcon',
  'iconName',
  'p',
  'm',
]

/** The argTypes of `TableSortLabel`'s stories, on every platform. */
export const tableSortLabelArgTypes = {
  children: {
    control: 'text',
    description: 'Label contents - the arrow is appended automatically.',
    table: { category: 'Content' },
  },
  isActive: {
    control: 'boolean',
    description: 'Active styling for the currently-sorted column.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  direction: {
    control: { type: 'select' },
    options: ['asc', 'desc'],
    description: 'Current sort direction - rotates the arrow.',
    table: { category: 'Behavior', defaultValue: { summary: 'asc' } },
  },
  shouldHideSortIcon: {
    control: 'boolean',
    description:
      'Hides the inactive sort icon, revealing it on hover/focus. Set `false` to keep it always visible (dimmed). Inherited from the enclosing `Table` via `TableContext`.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  iconName: {
    control: 'text',
    description: 'Sort arrow icon from the Icon registry.',
    table: { category: 'Visual', defaultValue: { summary: 'arrow_upward' } },
  },
  p,
  m,
} as const
