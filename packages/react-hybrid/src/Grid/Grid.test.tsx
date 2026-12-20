import { darkTheme } from '@gild-ui/core/theme'
import { hostsOf, painted } from '../../../react-native/vitest.react-native'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { View } from '../View'
import { Grid } from '.'

const { tight } = StyleSheet.create({ tight: { padding: 4 } })

/** The rules the web's engine wrote, as text: a grid's media blocks are rules, not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** On a phone, the items of each row of the grid, by test id: `null` for the room left at the end of a row. */
const rowsOf = (testId: string) =>
  [...(document.querySelector(`[data-host][data-testid="${testId}"]`)?.children ?? [])].map((row) =>
    [...row.children].map((cell) => cell.firstElementChild?.getAttribute('data-testid') ?? null)
  )

/** On a phone, the styles of the last `count` cells (views with a flex basis) and rows (views in a row). */
const drawnLast = (kind: 'cell' | 'row', count: number) =>
  hostsOf('View')
    .map((props) => painted(props))
    .filter((style) => (kind === 'cell' ? 'flexBasis' in style : style.flexDirection === 'row'))
    .slice(-count)

const items = (count: number, span?: Record<number, number | 'full'>) =>
  Array.from({ length: count }, (_, index) => (
    <View key={index} data-testid={`item-${index}`} span={span?.[index]} />
  ))

afterEach(() => {
  platform.resizeWindow()
})

describe('Grid', () => {
  it('is CSS grid on the web, and rows of cells on a phone', () => {
    renderThemed(
      <Grid data-testid="grid" gridTemplateColumns="repeat(2, 1fr)">
        {items(3)}
      </Grid>
    )
    expect(platform.hostName('grid')).toBe(platform.select({ web: 'div', native: 'View' }))
    expect(
      platform.select<unknown>({
        web: platform.painted('grid'),
        native: rowsOf('grid'),
      })
    ).toEqual(
      platform.select<unknown>({
        web: expect.objectContaining({ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' }),
        native: [
          ['item-0', 'item-1'],
          ['item-2', null],
        ],
      })
    )
  })

  it('places an item of more columns on the row it fits on, and one over every column on a row of its own', () => {
    renderThemed(
      <Grid data-testid="grid" gridTemplateColumns="1fr 1fr 1fr" columnGap={1}>
        {items(4, { 1: 2, 2: 'full' })}
      </Grid>
    )
    platform.select({
      web: () => expect(platform.painted('grid').columnGap).toBe(8),
      native: () => {
        expect(rowsOf('grid')).toEqual([['item-0', 'item-1'], ['item-2'], ['item-3', null]])
        expect(drawnLast('cell', 5)).toEqual([
          { flexGrow: 1, flexShrink: 0, flexBasis: 0, minWidth: 0 },
          { flexGrow: 2, flexShrink: 0, flexBasis: 8, minWidth: 0 },
          { flexGrow: 3, flexShrink: 0, flexBasis: 16, minWidth: 0 },
          { flexGrow: 1, flexShrink: 0, flexBasis: 0, minWidth: 0 },
          { flexGrow: 2, flexShrink: 0, flexBasis: 8, minWidth: 0 },
        ])
      },
    })()
  })

  it('puts its rows a row gap apart and its columns a gap apart, from the theme', () => {
    renderThemed(
      <Grid data-testid="grid" gap={2} gridTemplateColumns="1fr 1fr" alignItems="center">
        {items(2)}
      </Grid>
    )
    // The root's `gap` covers the row gap written before it, on a phone as on the web: the rows are as
    // far apart.
    expect(platform.painted('grid')).toMatchObject(
      platform.select({ web: { rowGap: 16 }, native: { gap: 16 } })
    )
    platform.select({
      web: () => expect(platform.painted('grid')).toMatchObject({ gap: 16, alignItems: 'center' }),
      native: () =>
        expect(drawnLast('row', 1)).toEqual([
          { flexDirection: 'row', columnGap: 16, alignItems: 'center' },
        ]),
    })()
  })

  it('takes the gaps of the grid props too', () => {
    renderThemed(
      <Grid data-testid="grid" gridRowGap="12px" gridColumnGap="6px">
        {items(1)}
      </Grid>
    )
    expect(platform.painted('grid')).toMatchObject({ rowGap: 12 })
    platform.select({
      web: () => expect(platform.painted('grid')).toMatchObject({ columnGap: 6 }),
      native: () => expect(drawnLast('row', 1)[0]).toMatchObject({ columnGap: 6 }),
    })()
  })

  it("lays out the theme's columns and gutter with `layout`, at the window's breakpoint", () => {
    platform.resizeWindow({ width: 400, height: 800 })
    renderThemed(
      <Grid data-testid="grid" layout>
        {items(5)}
      </Grid>
    )
    platform.select({
      web: () => expect(/min-width:\s*840px|width >= 840px/.test(webRules())).toBe(true),
      native: () => {
        expect(rowsOf('grid').map((row) => row.length)).toEqual([4, 2])
        expect(drawnLast('row', 1)[0]).toMatchObject({ columnGap: 16 })
        platform.resizeWindow({ width: 900, height: 800 })
        expect(rowsOf('grid').map((row) => row.length)).toEqual([6])
        expect(drawnLast('row', 1)[0]).toMatchObject({ columnGap: 24 })
      },
    })()
  })

  it('reads a responsive value at the breakpoint the window is in', () => {
    platform.resizeWindow({ width: 700, height: 800 })
    renderThemed(
      <Grid data-testid="grid" gridTemplateColumns={['1fr', '1fr 1fr 1fr']}>
        {items(3, { 0: { xs: 'full', sm: 1 } as never })}
      </Grid>
    )
    platform.select({
      web: () => expect(platform.hostName('grid')).toBe('div'),
      native: () => expect(rowsOf('grid')).toEqual([['item-0', 'item-1', 'item-2']]),
    })()
  })

  it('holds text, which a phone draws in a text of its own in its cell', () => {
    renderThemed(
      <Grid data-testid="grid" gridTemplateColumns="1fr 1fr" gap="auto">
        Loose text
        <View data-testid="item" />
      </Grid>
    )
    expect(platform.textOf('grid')).toBe('Loose text')
    platform.select({
      web: () => expect(platform.hostName('grid')).toBe('div'),
      native: () => expect(rowsOf('grid')).toEqual([[null, 'item']]),
    })()
  })

  it('is one column with no columns, and holds nothing with no items', () => {
    renderThemed(
      <>
        <Grid data-testid="grid">{items(2)}</Grid>
        <Grid data-testid="empty" />
      </>
    )
    platform.select({
      web: () => expect(platform.painted('empty').display).toBe('grid'),
      native: () => {
        expect(rowsOf('grid')).toEqual([['item-0'], ['item-1']])
        expect(rowsOf('empty')).toEqual([])
      },
    })()
  })

  it("reads View's style props, takes `style` last and the looks of `theme.components.Grid`", () => {
    const theme = {
      ...darkTheme,
      components: { Grid: { styleOverrides: { root: { opacity: 0.5 } } } },
    }
    renderThemed(
      <Grid data-testid="grid" p={2} m={1} style={tight}>
        {items(1)}
      </Grid>,
      theme
    )
    expect(platform.painted('grid')).toMatchObject({ padding: 4, margin: 8, opacity: 0.5 })
  })
})
