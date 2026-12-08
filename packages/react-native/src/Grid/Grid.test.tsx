import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { View } from '../View'
import { Dimensions, forgetHosts, hostProps, hostsOf, painted } from '../../vitest.react-native'
import { Grid } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

/** The cells of the grid `testID`: by row, the props of each. */
const rowsOf = (testID: string) => {
  const grid = document.querySelector(`[data-testid="${testID}"]`) as Element
  return Array.from(grid.children).map((row) =>
    Array.from(row.children).map((cell) => ({
      item: cell.firstElementChild?.getAttribute('data-testid') ?? null,
    }))
  )
}

/** The styles of the views without a `testID` - the rows and the cells - as they were last painted. */
const paintedViews = () =>
  hostsOf('View')
    .filter((props) => props.testID === undefined)
    .map((props) => painted(props))

const width = (points: number) =>
  vi.mocked(Dimensions.get).mockReturnValue({ width: points, height: 800, scale: 1, fontScale: 1 })

afterEach(() => {
  vi.mocked(Dimensions.get).mockReturnValue({ width: 400, height: 800, scale: 1, fontScale: 1 })
})

describe('Grid', () => {
  it('lays its items out in rows of the columns it is given, the room left at the end', () => {
    renderThemed(
      <Grid data-testid="grid" gridTemplateColumns="repeat(3, 1fr)">
        <View data-testid="a" span={2} />
        <View data-testid="b" />
        <View data-testid="c" span={2} />
      </Grid>
    )
    expect(rowsOf('grid')).toEqual([
      [{ item: 'a' }, { item: 'b' }],
      [{ item: 'c' }, { item: null }],
    ])
    expect(painted('grid')).toMatchObject({ flexDirection: 'column', rowGap: 0 })
  })

  it('gives each cell the flex of its span, a gutter apart, and the rows a gap apart', () => {
    forgetHosts()
    renderThemed(
      <Grid data-testid="grid" gridTemplateColumns="repeat(3, 1fr)" columnGap={2} rowGap={1}>
        <View data-testid="a" span={2} />
      </Grid>
    )
    expect(painted('grid')).toMatchObject({ rowGap: 8 })
    const [row, cell, rest] = paintedViews()
    expect(row).toMatchObject({ flexDirection: 'row', columnGap: 16 })
    expect(cell).toMatchObject({ flexGrow: 2, flexShrink: 0, flexBasis: 16, minWidth: 0 })
    expect(rest).toMatchObject({ flexGrow: 1, flexBasis: 0 })
  })

  it('takes the gap for both, a length as it is, and no gap for one that is not a length', () => {
    renderThemed(
      <>
        <Grid data-testid="grid" gridTemplateColumns="1fr 1fr" gap="12px">
          <View data-testid="a" />
        </Grid>
        <Grid data-testid="auto" gap="auto" />
      </>
    )
    expect(painted('grid')).toMatchObject({ rowGap: 12 })
    expect(painted('auto')).toMatchObject({ rowGap: 0 })
  })

  it('takes the full row for `span="full"`, and one column for an item with no span', () => {
    renderThemed(
      <Grid data-testid="grid" gridTemplateColumns="repeat(4, 1fr)">
        <View data-testid="a" span="full" />
        {'text'}
        <View data-testid="b" />
      </Grid>
    )
    expect(rowsOf('grid')).toEqual([
      [{ item: 'a' }],
      [{ item: null }, { item: 'b' }, { item: null }],
    ])
  })

  it("is laid out on the theme's columns and gutter for `layout`, by the window's breakpoint", () => {
    const items = Array.from({ length: 6 }, (_, index) => (
      <View key={index} data-testid={`i${index}`} span={2} />
    ))
    renderThemed(
      <Grid data-testid="grid" layout>
        {items}
      </Grid>
    )
    // A phone 400 wide is `xs`: four columns.
    expect(rowsOf('grid')).toHaveLength(3)
    act(() => {
      width(900)
      for (const [, handler] of vi.mocked(Dimensions.addEventListener).mock.calls) handler()
    })
    // `md`: twelve.
    expect(rowsOf('grid')).toHaveLength(1)
  })

  it("reads the grid's own responsive props at the window's breakpoint", () => {
    width(700)
    renderThemed(
      <Grid data-testid="grid" gridTemplateColumns={['1fr', 'repeat(2, 1fr)']} gap={{ sm: 2 }}>
        <View data-testid="a" span={{ xs: 'full', md: 1 }} />
        <View data-testid="b" />
      </Grid>
    )
    expect(rowsOf('grid')).toEqual([[{ item: 'a' }], [{ item: 'b' }, { item: null }]])
    expect(painted('grid')).toMatchObject({ rowGap: 16 })
  })

  it('has no rows without items, and takes the props of a View and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Grid: { styleOverrides: { root: { padding: 4 } } } }
    )
    renderThemed(
      <Grid data-testid="grid" m={1} bg="paper" style={sheet.own} className="mine" />,
      themes.light
    )
    expect(rowsOf('grid')).toEqual([])
    expect(painted('grid')).toMatchObject({
      margin: 8,
      backgroundColor: darkTheme.background.paper,
      opacity: 0.5,
      padding: 4,
    })
    expect(hostProps('grid')).toBeDefined()
  })

  it('aligns the items of each row, and has no form of the alignment of a grid container', () => {
    forgetHosts()
    renderThemed(
      <Grid
        data-testid="grid"
        gridTemplateColumns="1fr 1fr"
        alignItems="center"
        justifyContent="end"
        gridAutoFlow="dense"
      >
        <View data-testid="a" />
      </Grid>
    )
    expect(paintedViews()[0]).toMatchObject({ flexDirection: 'row', alignItems: 'center' })
    expect(painted('grid')).not.toHaveProperty('justifyContent')
  })
})
