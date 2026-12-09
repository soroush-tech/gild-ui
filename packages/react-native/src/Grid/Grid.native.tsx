import { Children, isValidElement, useSyncExternalStore, type ReactNode } from 'react'
import { Dimensions } from 'react-native'
import { flexbox } from '@soroush.tech/styled-system'
import { styled } from '../../../react/src/style/styled'
import { useTheme } from '../../../react/src/styleEngine'
import { View } from '../../../react/src/View'
import { mergeOverrides } from '../platform/overrides'
import type { GridProps } from '../../../react/src/Grid/Grid.types'
import { viewSystemProps } from '@gild-ui/shared/styles/View'
import {
  activeBreakpoints,
  atBreakpoint,
  breakpointsOf,
  cellFlex,
  columnsOf,
  gridRows,
  layoutAt,
  type Responsive,
} from './gridLayout'

// The phone's Grid, over the same props as the web's. A phone has no CSS grid: the items are laid out
// in rows of flex items (`gridLayout.ts`), from the columns (`gridTemplateColumns`, or `layout`'s, the
// theme's per breakpoint), each item's `span` and the gaps, read at the breakpoint the window is in.
// `layout` draws the frame (margin, max width) as on any View. The other grid props - areas, rows,
// auto flow, an item's `gridColumn` - have no phone form.

type Space = Record<string | number, number | string>

/** The points of a gap: a `theme.space` key, or a length. */
const pointsOf = (value: unknown, space: Space): number => {
  if (value === undefined || value === null) return 0
  const length = space[value as string] ?? value
  return typeof length === 'number' ? length : Number.parseFloat(String(length)) || 0
}

const subscribe = (onChange: () => void) => {
  const subscription = Dimensions.addEventListener('change', onChange)
  return () => subscription.remove()
}
const windowWidth = () => Dimensions.get('window').width

// The rows, a row gap apart. The style props of a View are written here: a phone's `View` inside
// takes the props a native view knows, and the theme's `View` overrides.
const GridRoot = styled(View, {
  name: 'Grid',
  label: 'grid',
  shouldForwardProp: (prop) => prop !== 'rowSpacing',
  systemProps: viewSystemProps,
})<{ rowSpacing: number }>(({ rowSpacing }) => ({ flexDirection: 'column', rowGap: rowSpacing }))

// A row of the grid, its cells a gutter apart, aligned as the grid's `alignItems` says.
const GridRow = styled('div', {
  label: 'GridRow',
  shouldForwardProp: (prop) => prop !== 'gutter' && prop !== 'alignItems',
})<{ gutter: number; alignItems?: GridProps['alignItems'] }>(
  ({ gutter }) => ({ flexDirection: 'row', columnGap: gutter }),
  flexbox
)

// A cell of `span` columns: the width of its columns and of the gutters inside it.
const GridCell = styled('div', {
  label: 'GridCell',
  shouldForwardProp: (prop) => prop !== 'span' && prop !== 'gutter',
})<{ span: number; gutter: number }>(({ span, gutter }) => cellFlex(span, gutter))

/** The span an item asks for: its `span` prop, `'full'` for every column. */
const spanOf = (
  child: ReactNode,
  read: (value: Responsive<number | 'full'> | undefined) => unknown
) => {
  const span = isValidElement<{ span?: Responsive<number | 'full'> }>(child)
    ? read(child.props.span)
    : undefined
  if (span === 'full') return Number.POSITIVE_INFINITY
  return typeof span === 'number' ? span : 1
}

export function Grid({
  children,
  layout,
  gap,
  rowGap,
  columnGap,
  gridGap,
  gridRowGap,
  gridColumnGap,
  gridTemplateColumns,
  alignItems,
  // What a phone has no form of: the other grid props and the flexbox props of a grid container.
  gridTemplateRows: _gridTemplateRows,
  gridTemplateAreas: _gridTemplateAreas,
  gridAutoFlow: _gridAutoFlow,
  gridAutoRows: _gridAutoRows,
  gridAutoColumns: _gridAutoColumns,
  justifyContent: _justifyContent,
  justifyItems: _justifyItems,
  alignContent: _alignContent,
  flexDirection: _flexDirection,
  flexWrap: _flexWrap,
  style,
  className,
  ...rest
}: Readonly<GridProps>) {
  const theme = useTheme()
  const width = useSyncExternalStore(subscribe, windowWidth, windowWidth)
  const all = breakpointsOf(theme.breakpoints).map(({ name }) => name)
  const active = activeBreakpoints(theme.breakpoints, width)
  const read = <T,>(value: Responsive<T> | undefined) => atBreakpoint(value, all, active)
  const space = theme.space as unknown as Space

  const frame = layout ? layoutAt(theme.layout as never, layout as never, active) : {}
  const template = read(gridTemplateColumns as Responsive<string | number>)
  const columns = template === undefined ? (frame.columns ?? 1) : columnsOf(template)
  // The gutter is the grid's own column gap where it sets one, and the layout's elsewhere.
  const gutter = pointsOf(
    read(columnGap as Responsive<string | number>) ??
      read(gridColumnGap as Responsive<string | number>) ??
      read(gap as Responsive<string | number>) ??
      read(gridGap as Responsive<string | number>) ??
      frame.gutter,
    space
  )
  const rowSpacing = pointsOf(
    read(rowGap as Responsive<string | number>) ??
      read(gridRowGap as Responsive<string | number>) ??
      read(gap as Responsive<string | number>) ??
      read(gridGap as Responsive<string | number>),
    space
  )

  const items = Children.toArray(children)
  const rows = gridRows(
    items.map((child) => spanOf(child, read)),
    columns
  )
  return (
    <GridRoot
      layout={layout}
      rowSpacing={rowSpacing}
      {...rest}
      {...mergeOverrides({ style, className })}
    >
      {rows.map((row) => (
        // A row is known by the first child it holds.
        <GridRow key={row[0].index} gutter={gutter} alignItems={alignItems}>
          {row.map(({ index, span }) => (
            <GridCell key={index ?? 'rest'} span={span} gutter={gutter}>
              {index === null ? null : items[index]}
            </GridCell>
          ))}
        </GridRow>
      ))}
    </GridRoot>
  )
}
