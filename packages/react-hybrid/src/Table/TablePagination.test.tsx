import { act, createElement, type ComponentType } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import {
  Table,
  TableBody,
  TableCell,
  TableControl,
  TableFooter,
  TablePagination,
  TablePaginationActions,
  TableRow,
  TableSortLabel,
  useTablePagination,
  useTableSelection,
  useTableSort,
  type TablePaginationProps,
} from '.'

// What the rows-per-page choice was given, and its change: a `NativeSelect` is a `<select>` on the web
// and a `Select` on a phone, each tested in its own folder.
const selects = vi.hoisted(() => [] as Record<string, unknown>[])
vi.mock('../NativeSelect', async (importOriginal) => {
  const real = await importOriginal<typeof import('../NativeSelect')>()
  return {
    ...real,
    NativeSelect: (props: Record<string, unknown>) => {
      selects.push(props)
      return createElement(real.NativeSelect as ComponentType<Record<string, unknown>>, props)
    },
  }
})
// A nav button has no test id of its own: each is given its `aria-label`.
vi.mock('../Pagination', async (importOriginal) => {
  const real = await importOriginal<typeof import('../Pagination')>()
  type Props = Parameters<typeof real.PaginationItem>[0]
  return {
    ...real,
    PaginationItem: (props: Props) =>
      createElement(real.PaginationItem as ComponentType<Record<string, unknown>>, {
        'data-testid': props['aria-label'],
        ...props,
      }),
  }
})

const { padded } = StyleSheet.create({ padded: { paddingTop: 12 } })

beforeEach(() => {
  selects.length = 0
})

/** The last props the rows-per-page choice was given. */
const lastSelect = () =>
  selects.at(-1) as Record<string, unknown> & { onChange: (v: unknown) => void }

/** Whether a nav button is off: its `disabled` on the web, a phone's `aria-disabled` or `disabled`. */
const isOff = (testId: string) => {
  const props = platform.hostProps(testId)
  return platform.select({
    web: props.disabled !== undefined,
    native: Boolean(props.disabled ?? props['aria-disabled']),
  })
}

const footer = (props: Partial<TablePaginationProps> = {}) => (
  <Table>
    <TableFooter>
      <TableRow>
        <TablePagination
          data-testid="pagination"
          count={57}
          page={0}
          rowsPerPage={10}
          onPageChange={() => {}}
          {...props}
        />
      </TableRow>
    </TableFooter>
  </Table>
)

describe('TablePagination', () => {
  it('is the footer cell across its row, with the size, the range and the buttons', () => {
    renderThemed(footer())
    expect(platform.hostName('pagination')).toBe(platform.select({ web: 'td', native: 'View' }))
    expect(
      platform.select({
        web: platform.hostProps('pagination').colspan,
        native: platform.painted('pagination').flexGrow,
      })
    ).toBe(platform.select<unknown>({ web: '1000', native: 1000 }))
    expect(platform.textOf('pagination')).toContain('Rows per page:')
    expect(platform.textOf('pagination')).toContain('1-10 of 57')
    expect(lastSelect()).toMatchObject({
      variant: 'text',
      size: 'sm',
      value: 10,
      disabled: false,
      options: [10, 25, 50, 100].map((value) => ({ label: String(value), value })),
      selectProps: { 'aria-label': 'Rows per page' },
    })
    expect(isOff('Go to previous page')).toBe(true)
    expect(isOff('Go to next page')).toBe(false)
  })

  it('changes the rows per page, as a number, and pages', () => {
    const onRowsPerPageChange = vi.fn()
    const onPageChange = vi.fn()
    renderThemed(footer({ onRowsPerPageChange, onPageChange }))
    act(() => lastSelect().onChange('25'))
    expect(onRowsPerPageChange).toHaveBeenCalledWith(25)
    platform.press('Go to next page')
    expect(onPageChange).toHaveBeenCalledWith(1)
  })

  it('changes the rows per page with no handler of its own', () => {
    renderThemed(footer())
    act(() => lastSelect().onChange(25))
    expect(platform.textOf('pagination')).toContain('1-10 of 57')
  })

  it('hides the choice with fewer than two options, and takes its labels, its style and its tag', () => {
    renderThemed(
      footer({
        rowsPerPageOptions: [{ label: 'All', value: -1 }],
        rowsPerPage: -1,
        count: -1,
        page: 0,
        rowsPerPageLabel: 'Per page',
        displayedRowsLabel: ({ from, to }) => `${from} to ${to}`,
        getItemAriaLabel: (type) => `${type} page`,
        shouldShowFirstButton: true,
        shouldShowLastButton: true,
        style: padded,
        as: 'th',
      })
    )
    expect(selects).toEqual([])
    expect(platform.textOf('pagination')).not.toContain('Per page')
    expect(platform.textOf('pagination')).toContain('1 to -1')
    expect(['first page', 'previous page', 'next page', 'last page'].map(isOff)).toEqual([
      true,
      true,
      false,
      true,
    ])
    expect(platform.painted('pagination').paddingTop).toBe(12)
    expect(platform.hostName('pagination')).toBe(platform.select({ web: 'th', native: 'View' }))
  })

  it('disables every control', () => {
    renderThemed(footer({ disabled: true, page: 2 }))
    expect(lastSelect().disabled).toBe(true)
    expect([isOff('Go to previous page'), isOff('Go to next page')]).toEqual([true, true])
  })
})

describe('TablePaginationActions', () => {
  it('is a row of nav buttons, small by default, off at the ends', () => {
    const onPageChange = vi.fn()
    renderThemed(
      <TablePaginationActions
        data-testid="actions"
        count={30}
        page={2}
        rowsPerPage={10}
        onPageChange={onPageChange}
        getItemAriaLabel={(type) => type}
        shouldShowFirstButton
        shouldShowLastButton
        style={padded}
      />
    )
    expect(platform.painted('actions')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: Number.parseFloat(String(darkTheme.space[0.5])),
      paddingTop: 12,
      ...platform.select<Record<string, unknown>>({ web: { display: 'inline-flex' }, native: {} }),
    })
    expect(['first', 'previous', 'next', 'last'].map(isOff)).toEqual([false, false, true, true])
    platform.press('first')
    expect(onPageChange).toHaveBeenCalledWith(0)
  })

  it('takes its own size', () => {
    const theme = {
      ...darkTheme,
      components: {
        PaginationItem: { variants: [{ props: { size: 'lg' }, style: { opacity: 0.5 } }] },
      },
    }
    renderThemed(
      <TablePaginationActions
        count={30}
        page={0}
        rowsPerPage={10}
        onPageChange={() => {}}
        getItemAriaLabel={(type) => type}
        size="lg"
      />,
      theme
    )
    expect(platform.painted('next').opacity).toBe(0.5)
  })
})

describe('the data side', () => {
  it("sorts, pages and selects with the web's hooks", () => {
    const data = [
      { name: 'b', age: 2 },
      { name: 'a', age: 3 },
      { name: 'c', age: 1 },
    ]
    function Demo() {
      const sort = useTableSort(['name', 'age'])
      const pagination = useTablePagination({ defaultRowsPerPage: 2 })
      const selection = useTableSelection(data.map((row) => row.name))
      return (
        <Table>
          <TableBody data-testid="body">
            <TableRow>
              <TablePagination
                data-testid="pagination"
                count={data.length}
                rowsPerPageOptions={[2]}
                {...pagination}
              />
            </TableRow>
            <TableRow>
              <TableSortLabel data-testid="sort" {...sort.name}>
                Name
              </TableSortLabel>
            </TableRow>
            <TableControl data={data} sort={sort} pagination={pagination}>
              {(row) => (
                <TableRow
                  key={row.name}
                  data-testid={row.name}
                  isSelected={selection.isSelected(row.name)}
                  onClick={selection.row(row.name).onChange}
                >
                  <TableCell>{row.name}</TableCell>
                </TableRow>
              )}
            </TableControl>
          </TableBody>
        </Table>
      )
    }
    renderThemed(<Demo />)
    const rows = () =>
      ['a', 'b', 'c'].filter((name) => document.querySelector(`[data-testid="${name}"]`))
    expect(rows()).toEqual(['a', 'b'])
    platform.press('sort')
    expect(rows()).toEqual(['b', 'c'])
    platform.press('Go to next page')
    expect(rows()).toEqual(['a'])
    platform.press('a')
    expect(platform.painted('a').backgroundColor).toBe(darkTheme.palette.primary.dark.toLowerCase())
  })
})
