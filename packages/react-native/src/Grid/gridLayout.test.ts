import {
  activeBreakpoints,
  atBreakpoint,
  breakpointsOf,
  cellFlex,
  columnsOf,
  gridRows,
  layoutAt,
} from './gridLayout'

const breakpoints = { md: '840px', xs: '0px', sm: '600px', up: () => '' }
const all = ['xs', 'sm', 'md']

describe('the breakpoints', () => {
  it('are the lengths of the theme, from the smallest, without its helpers', () => {
    expect(breakpointsOf(breakpoints)).toEqual([
      { name: 'xs', from: 0 },
      { name: 'sm', from: 600 },
      { name: 'md', from: 840 },
    ])
    expect(breakpointsOf({ a: 0, b: 10 })).toEqual([
      { name: 'a', from: 0 },
      { name: 'b', from: 10 },
    ])
  })

  it('apply from where each starts', () => {
    expect(activeBreakpoints(breakpoints, 400)).toEqual(['xs'])
    expect(activeBreakpoints(breakpoints, 700)).toEqual(['xs', 'sm'])
    expect(activeBreakpoints(breakpoints, 840)).toEqual(['xs', 'sm', 'md'])
  })
})

describe('atBreakpoint', () => {
  it('is a single value as it is, and nothing for nothing', () => {
    expect(atBreakpoint(3, all, ['xs'])).toBe(3)
    expect(atBreakpoint(undefined, all, ['xs'])).toBeUndefined()
  })

  it('reads a list by position, mobile first', () => {
    expect(atBreakpoint([1, 2, 3], all, ['xs'])).toBe(1)
    expect(atBreakpoint([1, null, 3], all, ['xs', 'sm'])).toBe(1)
    expect(atBreakpoint([1, 2, 3], all, all)).toBe(3)
    expect(atBreakpoint([null, 2], all, ['xs'])).toBeUndefined()
  })

  it('reads an object by name, mobile first', () => {
    expect(atBreakpoint({ xs: 'full', md: 6 }, all, ['xs', 'sm'])).toBe('full')
    expect(atBreakpoint({ xs: 'full', md: 6 }, all, all)).toBe(6)
    expect(atBreakpoint({ md: 6 }, all, ['xs'])).toBeUndefined()
  })

  it('takes an object with no breakpoint names as a value', () => {
    const value = { columns: 3 }
    expect(atBreakpoint(value, all, ['xs'])).toBe(value)
  })
})

describe('columnsOf', () => {
  it('counts a repeat, or the tracks', () => {
    expect(columnsOf('repeat(3, 1fr)')).toBe(3)
    expect(columnsOf('1fr 2fr')).toBe(2)
    expect(columnsOf(' minmax(0, 1fr)  200px ')).toBe(2)
    expect(columnsOf(4)).toBe(4)
  })

  it('is one with nothing to count', () => {
    expect(columnsOf(undefined)).toBe(1)
    expect(columnsOf('')).toBe(1)
    expect(columnsOf('   ')).toBe(1)
    expect(columnsOf(0)).toBe(1)
  })
})

describe('layoutAt', () => {
  const theme = {
    xs: { content: { columns: 4, gutter: 2 } },
    sm: { content: { columns: 8 } },
    md: { content: { columns: 12, gutter: 3 } },
  }

  it("is the theme's, mobile first, for `true`", () => {
    expect(layoutAt(theme, true, ['xs'])).toEqual({ columns: 4, gutter: 2 })
    expect(layoutAt(theme, true, ['xs', 'sm'])).toEqual({ columns: 8, gutter: 2 })
    expect(layoutAt(theme, true, all)).toEqual({ columns: 12, gutter: 3 })
  })

  it('takes the fields of the prop everywhere, and its entries from their breakpoint up', () => {
    expect(layoutAt(theme, { columns: 6 }, ['xs'])).toEqual({ columns: 6, gutter: 2 })
    const layout = { gutter: 1, md: { columns: 16 } }
    expect(layoutAt(theme, layout, ['xs', 'sm'])).toEqual({ columns: 8, gutter: 1 })
    expect(layoutAt(theme, layout, all)).toEqual({ columns: 16, gutter: 1 })
    expect(layoutAt({}, true, ['xs'])).toEqual({ columns: undefined, gutter: undefined })
  })
})

describe('gridRows', () => {
  it('fills a row, and starts the next with an item that does not fit', () => {
    expect(gridRows([2, 1, 2], 3)).toEqual([
      [
        { index: 0, span: 2 },
        { index: 1, span: 1 },
      ],
      [
        { index: 2, span: 2 },
        { index: null, span: 1 },
      ],
    ])
  })

  it('gives a span over the columns the whole row, and one of less than one a column', () => {
    expect(gridRows([Number.POSITIVE_INFINITY, 0], 2)).toEqual([
      [{ index: 0, span: 2 }],
      [
        { index: 1, span: 1 },
        { index: null, span: 1 },
      ],
    ])
  })

  it('has no rows without items', () => {
    expect(gridRows([], 4)).toEqual([])
  })
})

describe('cellFlex', () => {
  it('grows by its span from the gutters it covers', () => {
    expect(cellFlex(3, 16)).toEqual({ flexGrow: 3, flexShrink: 0, flexBasis: 32, minWidth: 0 })
  })

  it('gives each cell the width of its columns and of the gutters inside it', () => {
    // A row 300 wide in 3 columns with a gutter of 30: a column is 80, two are 190.
    const width = 300
    const gutter = 30
    const row = [cellFlex(2, gutter), cellFlex(1, gutter)]
    const free =
      width - (row.length - 1) * gutter - row.reduce((sum, cell) => sum + cell.flexBasis, 0)
    const total = row.reduce((sum, cell) => sum + cell.flexGrow, 0)
    const widths = row.map((cell) => cell.flexBasis + (free * cell.flexGrow) / total)
    expect(widths).toEqual([190, 80])
  })
})
