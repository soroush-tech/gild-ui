import { Children, isValidElement, type ReactNode } from 'react'
import {
  activeBreakpoints,
  atBreakpoint,
  breakpointsOf,
  cellFlex,
  columnsOf,
  gridRows,
  layoutAt,
  type Responsive,
} from '@gild-ui/shared/logic/gridLayout'
import { useTheme, type SharedProperties } from '../engine/styleEngine'
import { styled } from '../style/styled'
import { BaseView } from './View'
import type { UseGridTracks } from './types'
import { useWindowSize } from './windowSize'

// A phone has no CSS grid: the items are laid out in rows of flex items (`gridLayout`), from the
// columns (`gridTemplateColumns`, or `layout`'s, the theme's per breakpoint), each item's `span` and
// the gaps, read at the breakpoint the window is in. The rows are a row gap apart, which the grid
// draws.

type Space = Record<string | number, number | string>
type Value = Responsive<string | number>

/** The points of a gap: a `theme.space` key, or a length. */
const pointsOf = (value: unknown, space: Space): number => {
  const length = space[value as string] ?? value
  return typeof length === 'number' ? length : Number.parseFloat(String(length)) || 0
}

// A row of the grid, its cells a gutter apart, aligned as the grid's `alignItems` says.
type AlignItems = SharedProperties['alignItems']
const GridRow = styled(BaseView, { label: 'GridRow' })<{ gutter: number; alignItems?: AlignItems }>(
  ({ gutter, alignItems }) => ({
    flexDirection: 'row',
    columnGap: gutter,
    ...(alignItems !== undefined && { alignItems }),
  })
)

// A cell of `span` columns: the width of its columns and of the gutters inside it.
const GridCell = styled(BaseView, { label: 'GridCell' })<{ span: number; gutter: number }>(
  ({ span, gutter }) => cellFlex(span, gutter)
)

/** The span an item asks for: its `span` prop, `'full'` for every column. */
const spanOf = (child: ReactNode, read: (value: unknown) => unknown) => {
  const span = isValidElement<{ span?: unknown }>(child) ? read(child.props.span) : undefined
  if (span === 'full') return Number.POSITIVE_INFINITY
  return typeof span === 'number' ? span : 1
}

/** The tracks of a grid on a phone: rows of cells, at the breakpoint the window is in. */
export const useGridTracks: UseGridTracks = (props, children) => {
  const theme = useTheme()
  const { width } = useWindowSize()
  const all = breakpointsOf(theme.breakpoints).map(({ name }) => name)
  const active = activeBreakpoints(theme.breakpoints, width)
  const read = (value: unknown) => atBreakpoint(value as Value, all, active)
  const space = theme.space as unknown as Space
  const { layout, gap, rowGap, columnGap, gridGap, gridRowGap, gridColumnGap } = props

  const frame = layout ? layoutAt(theme.layout as never, layout as never, active) : {}
  const template = read(props.gridTemplateColumns)
  const columns = template === undefined ? (frame.columns ?? 1) : columnsOf(template)
  // The gutter is the grid's own column gap where it sets one, and the layout's elsewhere.
  const gutter = pointsOf(
    read(columnGap) ?? read(gridColumnGap) ?? read(gap) ?? read(gridGap) ?? frame.gutter,
    space
  )
  const items = Children.toArray(children)
  const rows = gridRows(
    items.map((child) => spanOf(child, read)),
    columns
  )
  return {
    rowGap: pointsOf(read(rowGap) ?? read(gridRowGap) ?? read(gap) ?? read(gridGap), space),
    content: rows.map((row) => (
      // A row is known by the first item it holds.
      <GridRow key={row[0].index} gutter={gutter} alignItems={read(props.alignItems) as AlignItems}>
        {row.map(({ index, span }) => (
          <GridCell key={index ?? 'rest'} span={span} gutter={gutter}>
            {index === null ? null : items[index]}
          </GridCell>
        ))}
      </GridRow>
    )),
  }
}
