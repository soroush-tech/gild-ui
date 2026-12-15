// A phone has no CSS grid: a grid there lays its items out in rows of flex items, computed here from
// the number of columns, each item's span and the gutter. Everything a prop of the web's grid can be
// responsive in is read at the breakpoint the window is in. Neutral: every hybrid package reads it.

/** A value by breakpoint, as the style props take it: one value, a list by position, or an object by name. */
export type Responsive<T> = T | readonly (T | null | undefined)[] | { readonly [name: string]: T }

/** The breakpoints of the theme, from the smallest: their names and where each starts, in points. */
export const breakpointsOf = (breakpoints: object): { name: string; from: number }[] =>
  Object.entries(breakpoints)
    .filter((entry): entry is [string, string | number] =>
      ['string', 'number'].includes(typeof entry[1])
    )
    .map(([name, from]) => ({ name, from: Number.parseFloat(String(from)) }))
    .sort((a, b) => a.from - b.from)

/** The names of the breakpoints that apply to a window `width` wide, from the smallest up. */
export const activeBreakpoints = (breakpoints: object, width: number): string[] =>
  breakpointsOf(breakpoints)
    .filter(({ from }) => from <= width)
    .map(({ name }) => name)

const isByName = (value: unknown): value is { readonly [name: string]: unknown } =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * The value of a responsive prop where the breakpoints `active` apply (`activeBreakpoints`), mobile
 * first: the value of the largest of them that sets one. `all` are the names of every breakpoint, in
 * order, for a list by position.
 */
export function atBreakpoint<T>(
  value: Responsive<T> | undefined,
  all: readonly string[],
  active: readonly string[]
): T | undefined {
  if (Array.isArray(value)) {
    const list = value as readonly (T | null | undefined)[]
    return list.slice(0, active.length).findLast((entry) => entry != null) ?? undefined
  }
  if (isByName(value) && all.some((name) => name in value)) {
    const byName = value as { readonly [name: string]: T }
    return active.map((name) => byName[name]).findLast((entry) => entry !== undefined)
  }
  return value as T | undefined
}

/**
 * The number of columns of a `gridTemplateColumns` value: the count of `repeat(n, ...)`, or the
 * number of tracks; one when there is none. `repeat(auto-fill, ...)` has no count a phone can know.
 */
export function columnsOf(template: string | number | undefined): number {
  if (typeof template === 'number') return Math.max(1, template)
  if (!template) return 1
  const repeated = /^\s*repeat\(\s*(\d+)\s*,/.exec(template)
  if (repeated) return Number(repeated[1])
  // The tracks are the words at the top level: `minmax(0, 1fr)` is one.
  let depth = 0
  let tracks = 0
  let inTrack = false
  for (const char of template) {
    if (char === '(') depth++
    if (char === ')') depth--
    const isSpace = /\s/.test(char) && depth === 0
    if (!isSpace && !inTrack) tracks++
    inTrack = !isSpace
  }
  return Math.max(1, tracks)
}

/** A layout entry of `theme.layout` or of the `layout` prop: what of it a grid reads. */
interface LayoutEntry {
  columns?: number
  gutter?: string | number
}

/**
 * The columns and the gutter of `layout` where the breakpoints `active` apply: the theme's
 * `layout[name].content`, mobile first, then the prop's fields at every breakpoint, then its entries
 * under the names of breakpoints, from there up. `true` is the theme's alone.
 */
export function layoutAt(
  themeLayout: { readonly [name: string]: { content?: LayoutEntry } | undefined },
  layout: true | { readonly [key: string]: unknown },
  active: readonly string[]
): LayoutEntry {
  const own = layout === true ? {} : layout
  const entries = [
    ...active.map((name) => themeLayout[name]?.content),
    own as LayoutEntry,
    ...active.map((name) => own[name] as LayoutEntry | undefined),
  ]
  return entries.reduce<LayoutEntry>(
    (result, entry) => ({
      columns: entry?.columns ?? result.columns,
      gutter: entry?.gutter ?? result.gutter,
    }),
    {}
  )
}

/** One cell of a row: the item at `index` (`null` for the room left at the end) and its span. */
export interface GridCell {
  index: number | null
  span: number
}

/**
 * The rows of items whose spans are `spans` in `columns` columns: an item goes on the row it fits on,
 * or starts the next, as the web's grid places them; a span over the columns takes the row. Each row
 * that is not full ends with the room that is left, so its items keep the width of their columns.
 */
export function gridRows(spans: readonly number[], columns: number): GridCell[][] {
  const rows: GridCell[][] = []
  let row: GridCell[] = []
  let used = 0
  const close = () => {
    if (used < columns) row.push({ index: null, span: columns - used })
    rows.push(row)
    row = []
    used = 0
  }
  spans.forEach((wanted, index) => {
    const span = Math.min(Math.max(1, Math.round(wanted)), columns)
    if (used + span > columns) close()
    row.push({ index, span })
    used += span
  })
  if (row.length > 0) close()
  return rows
}

/**
 * The flex of a cell of `span` columns, with `gutter` points between two columns: it grows by its
 * span from a basis of the gutters it covers, so a row of cells, the gutters between them taken off,
 * gives each the width of its columns and of the gutters inside it, as the web's grid does.
 */
export const cellFlex = (span: number, gutter: number) => ({
  flexGrow: span,
  flexShrink: 0,
  flexBasis: (span - 1) * gutter,
  minWidth: 0,
})
