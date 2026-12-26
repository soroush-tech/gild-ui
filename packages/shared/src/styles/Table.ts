import { border, get, layout, space, system } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type { TableAlign, TableBorderColorToken } from '../props/Table'
import type { StyleTheme, Theme } from '../theme/themes'

// The styles of `Table`, of its sections (`TableHead`, `TableBody`, `TableFooter`) and of
// `TableContainer`, for every platform.

/**
 * The table's own props stay off the element. `tableAlign`, not `align`: the `align` attribute of a web
 * `<table>` (left|center|right) clashes with `TableAlign` (adds 'justify'); it drives `textAlign` only.
 */
export const tableShouldForwardProp = createShouldForwardProp([...props, 'tableAlign'])

// bg → theme.background (borderColor is handled by `tableBorderStyles` so the frame and the descendant
// cascade always share one resolved color; `color` is broadcast-only and paints nothing on the table).
const tableColorSystem = system({
  bg: { property: 'backgroundColor', scale: 'background' },
})

/** The style props of the table, after the theme's overrides. */
export const tableSystemProps = [space, layout, border, tableColorSystem]

/** What the styles of the table read. */
export interface TableStyleProps {
  theme?: StyleTheme
  borderRadius?: unknown
  borderColor?: TableBorderColorToken
  tableAlign?: TableAlign
}

/**
 * `border-collapse: collapse` defeats `border-radius` - when a radius is requested, switch to the
 * separate border model (spacing 0) and clip the cell corners so backgrounds follow the rounding.
 */
export const tableCollapseStyles = ({ borderRadius }: TableStyleProps) =>
  borderRadius
    ? ({ borderCollapse: 'separate', borderSpacing: 0, overflow: 'hidden' } as const)
    : ({ borderCollapse: 'collapse' } as const)

/** The color of the frame and of every border inside the table: `theme.border[borderColor]`. */
export const tableBorderColor = ({
  theme,
  borderColor = 'light',
}: Pick<TableStyleProps, 'borderColor'> & { theme?: Pick<Theme, 'border'> }): string =>
  get(theme, `border.${borderColor}`)

/**
 * Subtle default frame + color cascade: the table's borderColor flows to every descendant border (row
 * dividers, custom cell/row borders). `:where()` keeps the cascade at class specificity, so a
 * borderColor set on a child - whose class is inserted later - always wins. Children without a border
 * width are unaffected (color alone paints nothing).
 */
export const tableBorderStyles = (props: TableStyleProps) => {
  const color = tableBorderColor(props)
  return {
    border: `${get(props.theme, 'borderWidths.thin')} solid ${color}`,
    '& :where(thead, tbody, tfoot, tr, td, th)': { borderColor: color },
  }
}

/** The text alignment every cell inherits. */
export const tableAlignStyles = ({ tableAlign }: TableStyleProps) =>
  tableAlign ? { textAlign: tableAlign } : {}

/** The styles of the table, in order. */
export const tableStyles = [
  { width: '100%' },
  tableCollapseStyles,
  tableBorderStyles,
  tableAlignStyles,
] as const

/** A section's style props stay off the element. */
export const tableSectionShouldForwardProp = createShouldForwardProp([...props])

const tableSectionColorSystem = system({
  color: { property: 'color', scale: 'text' },
  bg: { property: 'backgroundColor', scale: 'background' },
  borderColor: { property: 'borderColor', scale: 'border' },
})

/** The style props of a section (`TableHead`, `TableBody`, `TableFooter`), after the theme's overrides. */
export const tableSectionSystemProps = [space, border, tableSectionColorSystem]

/**
 * The styles of a `TableContainer`, a View: wide tables scroll horizontally inside it instead of
 * breaking the page layout.
 */
export const tableContainerStyles = { overflowX: 'auto' } as const
