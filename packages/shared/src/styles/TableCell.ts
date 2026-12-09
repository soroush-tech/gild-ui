import { border, get, space, system, typography } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type {
  TableCellAlign,
  TableCellPadding,
  TableCellSortDirection,
  TableCellVariant,
  TableSection,
} from '../props/TableCell'
import type { StyleTheme, Theme } from '../theme/themes'

/**
 * The cell's own props stay off the element. `cellAlign`, not `align`: the `align` attribute of a web
 * `<td>`/`<th>` (left|center|right|justify|char) clashes with `TableCellAlign` (adds 'inherit'); it
 * drives `textAlign` only.
 */
export const tableCellShouldForwardProp = createShouldForwardProp([
  ...props,
  'cellAlign',
  'cellPadding',
  'hasEllipsis',
  'isSticky',
  'variant',
])

const tableCellColorSystem = system({
  color: { property: 'color', scale: 'text' },
  bg: { property: 'backgroundColor', scale: 'background' },
  borderColor: { property: 'borderColor', scale: 'border' },
})

/** The style props of the cell, after the theme's overrides. */
export const tableCellSystemProps = [space, typography, border, tableCellColorSystem]

/** What the styles of a cell read. */
export interface TableCellStyleProps {
  theme: StyleTheme
  size?: keyof Theme['sizes']
  cellPadding?: TableCellPadding
  cellAlign?: TableCellAlign
  hasEllipsis?: boolean
  /** Resolved from `TableContext.hasStickyHeader` for header cells. */
  isSticky?: boolean
}

/** What a cell is, from its own props, its section and its table. */
export interface TableCellResolution {
  variant: TableCellVariant
  isHead: boolean
  /** A header cell of a table with a sticky header. */
  isSticky: boolean
  /** The header cell's scope: `'col'` unless it was given. */
  scope?: string
  /** `aria-sort` of the cell. */
  ariaSort?: 'ascending' | 'descending'
}

/**
 * What a cell resolves: its variant (its own, else its section's, else `body`), whether it heads its
 * column, the scope of a header, its `aria-sort`, and whether it sticks - a header cell sticks when its
 * table has a sticky header; no other cell does, and nothing sticks across.
 */
export const resolveTableCell = ({
  variant,
  section,
  scope,
  sortDirection,
  hasStickyHeader,
}: {
  variant?: TableCellVariant
  section?: TableSection
  scope?: string
  sortDirection?: TableCellSortDirection
  hasStickyHeader?: boolean
}): TableCellResolution => {
  const resolved = variant ?? section ?? 'body'
  const isHead = resolved === 'head'
  return {
    variant: resolved,
    isHead,
    isSticky: isHead && Boolean(hasStickyHeader),
    scope: scope ?? (isHead ? 'col' : undefined),
    ariaSort: sortDirection && (sortDirection === 'asc' ? 'ascending' : 'descending'),
  }
}

/** size → theme.sizes density (padding + fontSize); cellPadding 'none' zeroes the box. */
export const tableCellSizeStyles = ({
  theme,
  size,
  cellPadding = 'normal',
}: TableCellStyleProps) => {
  const s = theme.sizes[size ?? themeDefault(theme, 'size', 'md')]
  const fontSize = theme.fontSizes[s.fontSize]
  if (cellPadding === 'none') return { padding: 0, fontSize }
  return {
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize,
  }
}

/**
 * Always emitted: `inherit` overrides the browser's default `<th>` centering so header and body cells
 * align the same, following the enclosing Table's `align`.
 */
export const tableCellAlignStyles = ({
  cellAlign = 'inherit',
}: Pick<TableCellStyleProps, 'cellAlign'>) => ({
  textAlign: cellAlign,
})

/** Same truncation trio as Typography's noWrap. */
export const tableCellEllipsisStyles = ({
  hasEllipsis,
}: Pick<TableCellStyleProps, 'hasEllipsis'>) =>
  hasEllipsis ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } : {}

/**
 * Row divider - cells carry a default bottom border because `<tr>` borders don't render in the separate
 * border model (used when the Table is rounded). Width/style only: the color cascades from the enclosing
 * Table's borderColor, and a cell's own borderColor prop overrides it.
 */
export const tableCellDividerStyles = ({ theme }: { theme?: StyleTheme }) => ({
  borderBottomWidth: get(theme, 'borderWidths.thin'),
  borderBottomStyle: 'solid' as const,
})

/** The opaque background of a sticky header cell, so scrolled rows don't bleed through it. */
export const tableCellStickyBackground = (theme: StyleTheme | undefined): string =>
  get(theme, 'background.paper')

/**
 * Sticky headers need an opaque default background so scrolled rows don't bleed through. Declared
 * before the style props so an explicit `bg` prop overrides it.
 */
export const tableCellStickyStyles = ({
  isSticky,
  theme,
}: Pick<TableCellStyleProps, 'isSticky'> & { theme?: StyleTheme }) =>
  isSticky
    ? ({ position: 'sticky', top: 0, backgroundColor: tableCellStickyBackground(theme) } as const)
    : {}

/** The styles of a cell, in order. */
export const tableCellStyles = [
  tableCellSizeStyles,
  tableCellDividerStyles,
  tableCellStickyStyles,
  tableCellEllipsisStyles,
  tableCellAlignStyles,
] as const
