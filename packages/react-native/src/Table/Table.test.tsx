import { act, render } from '@testing-library/react'
import { AccessibilityInfo } from 'react-native'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { createTheme, darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { call, finger, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableContext,
  TableControl,
  TableFooter,
  TableHead,
  TablePagination,
  TablePaginationActions,
  TableRow,
  TableSectionContext,
  TableSortLabel,
  useTablePagination,
  useTableSelection,
  useTableSort,
} from '.'
import { configureWithMotion } from '../transition/describeTransition'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const { palette, text, border, background, sizes } = darkTheme
// The font sizes in points, as a phone holds them: the theme writes them with px().
const fontSizes = darkTheme.fontSizes.map(lengthInPoints)

/** The props of the text with this content. */
const textOf = (content: string) =>
  hostsOf('Text').findLast((props) => props.children === content) as Record<string, unknown>

/** The names of the pressable items, in order. */
const names = () => hostsOf('Pressable').map((props) => props['aria-label'])

describe('Table', () => {
  it('is a framed view of rows, a table to the screen reader', () => {
    renderThemed(
      <Table data-testid="table">
        <TableBody data-testid="body">
          <TableRow data-testid="row">
            <TableCell data-testid="cell">Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(hostProps('table').role).toBe('table')
    expect(painted('table')).toMatchObject({
      flexDirection: 'column',
      borderWidth: 1,
      borderColor: border.light,
    })
    expect(painted('table').overflow).toBeUndefined()
    expect(hostProps('body').role).toBe('rowgroup')
    expect(hostProps('row').role).toBe('row')
    expect(painted('row')).toMatchObject({ flexDirection: 'row' })
    expect(hostProps('cell').role).toBe('cell')
    // Its own props are not props of the view.
    expect(hostProps('table').size).toBeUndefined()
  })

  it('takes its border color, a radius, a background and its class and style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(
      <Table
        data-testid="table"
        borderColor="dark"
        borderRadius="md"
        bg="paper"
        as="div"
        className="mine"
        style={sheet.own}
      >
        <TableBody>
          <TableRow>
            <TableCell data-testid="cell">1</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(painted('table')).toMatchObject({
      borderColor: border.dark,
      overflow: 'hidden',
      backgroundColor: background.paper,
      opacity: 0.5,
    })
    // The rows are divided in the table's border color.
    expect(painted('cell')).toMatchObject({
      borderBottomWidth: 1,
      borderBottomColor: border.dark,
    })
  })

  it('keeps its head at the top of a scroll view with a sticky header, on an opaque background', () => {
    renderThemed(
      <Table hasStickyHeader>
        {false}
        <TableHead>
          <TableRow>
            <TableCell data-testid="head">Name</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell data-testid="cell">Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(hostsOf('ScrollView').at(-1)).toMatchObject({
      stickyHeaderIndices: [0],
      nestedScrollEnabled: true,
    })
    expect(painted('head').backgroundColor).toBe(background.paper)
    expect(painted('cell').backgroundColor).toBeUndefined()
  })

  it('has nothing to keep without a head', () => {
    renderThemed(
      <Table hasStickyHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(hostsOf('ScrollView')).toHaveLength(0)
  })

  it('gives its cells its context, which their own props win over', () => {
    const seen: unknown[] = []
    renderThemed(
      <Table size="sm" cellPadding="none" hasEllipsis color="secondary">
        <TableBody>
          <TableContext.Consumer>{(value) => (seen.push(value), null)}</TableContext.Consumer>
          <TableSectionContext.Consumer>
            {(section) => (seen.push(section), null)}
          </TableSectionContext.Consumer>
          <TableRow>
            <TableCell data-testid="tight">Ada</TableCell>
            <TableCell data-testid="own" size="lg" cellPadding="normal" hasEllipsis={false}>
              Bo
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(seen).toEqual([
      expect.objectContaining({ size: 'sm', cellPadding: 'none', color: 'secondary' }),
      'body',
    ])
    expect(painted('tight')).toMatchObject({ padding: 0 })
    expect(textOf('Ada')).toMatchObject({ numberOfLines: 1 })
    expect(painted(textOf('Ada')).fontSize).toBe(fontSizes[sizes.sm.fontSize])
    // The theme's `space` in points.
    expect(painted('own')).toMatchObject({ paddingTop: 12 })
    expect(textOf('Bo').numberOfLines).toBeUndefined()
  })
})

describe('TableContainer', () => {
  it('is a horizontal scroll view, and the table in it is at least as wide', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(
      <TableContainer data-testid="box" as="section" style={sheet.own} maxHeight={300}>
        <Table data-testid="table">
          <TableBody />
        </Table>
      </TableContainer>
    )
    expect(hostProps('box')).toMatchObject({
      horizontal: true,
      showsHorizontalScrollIndicator: true,
    })
    expect(painted('box')).toMatchObject({ flexGrow: 0, opacity: 0.5, maxHeight: 300 })
    expect(painted('table').minWidth).toBeUndefined()
    act(() => call('box', 'onLayout', { nativeEvent: { layout: { width: 320 } } }))
    expect(painted('table').minWidth).toBe(320)
  })
})

describe('the sections', () => {
  it.each([
    [TableHead, 'head', 'columnheader'],
    [TableBody, 'body', 'cell'],
    [TableFooter, 'footer', 'cell'],
  ] as const)('%o makes %s cells, its color their text', (Section, _name, role) => {
    renderThemed(
      <Section data-testid="section" color="secondary" bg="paper" as="div">
        <TableRow>
          <TableCell data-testid="cell">x</TableCell>
        </TableRow>
      </Section>
    )
    expect(painted('section')).toMatchObject({ backgroundColor: background.paper })
    expect(painted('section').color).toBeUndefined()
    expect(hostProps('cell').role).toBe(role)
    expect(painted(textOf('x')).color).toBe(text.secondary)
  })
})

describe('TableCell', () => {
  it('heads its column in a head, bold, or its row with a row scope', () => {
    renderThemed(
      <TableHead>
        <TableRow>
          <TableCell data-testid="col">Name</TableCell>
          <TableCell data-testid="row" scope="row">
            Ada
          </TableCell>
        </TableRow>
      </TableHead>
    )
    expect(hostProps('col').role).toBe('columnheader')
    expect(hostProps('row').role).toBe('rowheader')
    expect(painted(textOf('Name')).fontWeight).toBe('bold')
  })

  it('takes a share of its row for each column it spans', () => {
    renderThemed(
      <>
        <TableCell data-testid="one">a</TableCell>
        <TableCell data-testid="three" colSpan={3}>
          b
        </TableCell>
      </>
    )
    expect(painted('one')).toMatchObject({ flexGrow: 1, flexBasis: 0, flexShrink: 1 })
    expect(painted('three').flexGrow).toBe(3)
    // Outside a table, the divider is the light border.
    expect(painted('one').borderBottomColor).toBe(border.light)
  })

  it("aligns its content by its own alignment, else its table's, else to the start", () => {
    renderThemed(
      <>
        <TableCell data-testid="start">a</TableCell>
        <TableCell data-testid="right" align="right">
          b
        </TableCell>
        <Table align="center">
          <TableBody>
            <TableRow>
              <TableCell data-testid="center">c</TableCell>
              <TableCell data-testid="justify" align="justify">
                d
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </>
    )
    expect(painted('start').justifyContent).toBe('flex-start')
    expect(painted(textOf('a')).textAlign).toBe('left')
    expect(painted('right').justifyContent).toBe('flex-end')
    expect(painted('center').justifyContent).toBe('center')
    expect(painted(textOf('c')).textAlign).toBe('center')
    expect(painted('justify').justifyContent).toBe('flex-start')
    expect(painted(textOf('d')).textAlign).toBe('justify')
  })

  it('says its sort as its value, and takes its color, its typography and its overrides', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(
      <>
        <TableCell
          data-testid="cell"
          sortDirection="desc"
          color="secondary"
          bg="paper"
          fontWeight="300"
          as="th"
          className="mine"
          style={sheet.own}
        >
          {42}
          <TableSortLabel data-testid="label">Age</TableSortLabel>
        </TableCell>
        <TableCell data-testid="asc" sortDirection="asc" />
      </>
    )
    expect(hostProps('cell').accessibilityValue).toEqual({ text: 'descending' })
    expect(hostProps('asc').accessibilityValue).toEqual({ text: 'ascending' })
    expect(painted('cell')).toMatchObject({ backgroundColor: background.paper, opacity: 0.5 })
    expect(painted(textOf(42 as unknown as string))).toMatchObject({
      color: text.secondary,
      fontWeight: '300',
    })
    expect(hostProps('label').role).toBe('button')
  })
})

describe('TableRow', () => {
  it('fills when selected, and its cells take the contrast text', () => {
    renderThemed(
      <Table color="secondary">
        <TableBody>
          <TableRow data-testid="row" isSelected>
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(painted('row').backgroundColor).toBe(palette.secondary.dark)
    expect(painted(textOf('Ada')).color).toBe(palette.secondary.contrastText)
  })

  it("takes its theme's default color, and keeps the section's text unless selected", () => {
    const themed = createTheme(darkTheme, { defaults: { color: 'secondary' } })
    renderThemed(
      <TableBody color="secondary">
        <TableRow data-testid="selected" isSelected>
          <TableCell>a</TableCell>
        </TableRow>
        <TableRow data-testid="plain" as="div">
          <TableCell>b</TableCell>
        </TableRow>
      </TableBody>,
      themed
    )
    expect(painted('selected').backgroundColor).toBe(themed.palette.secondary.dark)
    expect(painted('plain').backgroundColor).toBeUndefined()
    expect(painted(textOf('b')).color).toBe(themed.text.secondary)
  })

  it('is a pressable with a press, shaded while pressed when hoverable', () => {
    const onClick = vi.fn()
    renderThemed(
      <TableRow data-testid="row" isHoverable onClick={onClick} className="mine">
        <TableCell>Ada</TableCell>
      </TableRow>
    )
    expect(hostProps('row').role).toBe('row')
    act(() => finger.down('row'))
    expect(painted('row').backgroundColor).toBe(palette.primary.light)
    act(() => finger.up('row'))
    call('row', 'onPress')
    expect(onClick).toHaveBeenCalledOnce()
  })
})

describe('TableSortLabel', () => {
  it('is a button with its label and a hidden arrow, turned over for a descending sort', () => {
    renderThemed(
      <TableHead color="secondary">
        <TableRow>
          <TableCell>
            <TableSortLabel data-testid="label" direction="desc" type="button">
              Name
            </TableSortLabel>
          </TableCell>
        </TableRow>
      </TableHead>
    )
    expect(hostProps('label').role).toBe('button')
    expect(painted(textOf('Name'))).toMatchObject({
      color: text.secondary,
      fontWeight: 'bold',
      fontSize: fontSizes[sizes.md.fontSize],
    })
    const arrow = hostsOf('View').findLast((props) => props['aria-hidden'] === true)
    expect(painted(arrow as Record<string, unknown>)).toMatchObject({
      opacity: 0,
      transform: 'rotate(180deg)',
    })
    act(() => finger.down('label'))
    expect(painted('label').opacity).toBe(0.75)
  })

  it('shows the active arrow, and dims the others its table keeps in view', () => {
    renderThemed(
      <Table shouldHideSortIcon={false} size="lg">
        <TableBody>
          <TableRow>
            <TableCell>
              <TableSortLabel
                isActive
                iconProps={{ m: 1 }}
                slotProps={{ icon: { 'data-testid': 'a' } }}
              >
                A
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel slotProps={{ icon: { 'data-testid': 'b' } }}>B</TableSortLabel>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(painted('a')).toMatchObject({ opacity: 1, transform: 'rotate(0deg)' })
    expect(painted('b').opacity).toBe(0.5)
    expect(painted(textOf('A'))).toMatchObject({ fontSize: fontSizes[sizes.lg.fontSize] })
    expect(painted(textOf('A')).fontWeight).toBeUndefined()
  })

  // The web turns and fades the arrow over 200ms; a phone did at once. The motion driver eases both now,
  // and the system's ask for less motion drops the transition.
  describe('with the motion driver', () => {
    beforeEach(configureWithMotion)
    afterEach(() => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(false)
    })

    const sorted = (direction: 'asc' | 'desc') => (
      <TableSortLabel
        isActive
        direction={direction}
        slotProps={{ icon: { 'data-testid': 'arrow' } }}
      >
        Name
      </TableSortLabel>
    )

    it('turns and fades its arrow over the time of the web', () => {
      const { rerender } = renderThemed(sorted('asc'))
      expect(painted('arrow')).toMatchObject({
        transform: 'rotate(0deg)',
        transition: 'transform 200ms ease, opacity 200ms ease',
      })
      rerender(<ThemeProvider theme={darkTheme}>{sorted('desc')}</ThemeProvider>)
      expect(painted('arrow').transform).toBe('rotate(180deg)')
    })

    it('turns it at once for a user who asked for less motion', async () => {
      vi.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true)
      renderThemed(sorted('desc'))
      await act(async () => {})
      expect(painted('arrow').transition).toBeUndefined()
    })
  })

  it('takes a press, an element as its label, and the overrides of its slots', () => {
    const onClick = vi.fn()
    const sheet = StyleSheet.create({ root: { opacity: 0.25 }, icon: { opacity: 0.75 } })
    renderThemed(
      <TableSortLabel
        data-testid="label"
        onClick={onClick}
        style={sheet.root}
        iconName="expand_more"
        slotProps={{ icon: { style: sheet.icon, 'data-testid': 'icon' } }}
      >
        <TableCell data-testid="inner">x</TableCell>
      </TableSortLabel>
    )
    call('label', 'onPress')
    expect(onClick).toHaveBeenCalledOnce()
    expect(painted('label').opacity).toBe(0.25)
    expect(painted('icon').opacity).toBe(0.75)
    expect(hostProps('inner').role).toBe('cell')
  })
})

describe('TablePagination', () => {
  const paging = { count: 57, page: 0, rowsPerPage: 10, onPageChange: () => {} }

  it('is the footer cell across its row, with the size, the range and the buttons', () => {
    renderThemed(
      <TableFooter>
        <TableRow>
          <TablePagination data-testid="cell" {...paging} />
        </TableRow>
      </TableFooter>
    )
    expect(hostProps('cell').role).toBe('cell')
    expect(painted('cell').flexGrow).toBe(1000)
    expect(textOf('Rows per page:')).toBeDefined()
    expect(textOf('1-10 of 57')).toBeDefined()
    expect(names()).toEqual(['Rows per page', 'Go to previous page', 'Go to next page'])
    expect(hostsOf('Pressable')[0]).toMatchObject({ accessibilityValue: { text: '10' } })
  })

  it('moves to the next size on each press, and pages', () => {
    const onPageChange = vi.fn()
    const onRowsPerPageChange = vi.fn()
    renderThemed(
      <TablePagination
        {...paging}
        rowsPerPage={100}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
        shouldShowFirstButton
        shouldShowLastButton
      />
    )
    const pressables = hostsOf('Pressable')
    call(pressables[0], 'onPress')
    expect(onRowsPerPageChange).toHaveBeenCalledWith(10)
    expect(names()).toEqual([
      'Rows per page',
      'Go to first page',
      'Go to previous page',
      'Go to next page',
      'Go to last page',
    ])
    call(hostsOf('Pressable').at(-1) as Record<string, unknown>, 'onPress')
    expect(onPageChange).toHaveBeenCalledWith(0)
  })

  it('shows a size that is no option, hides the choice with fewer than two, and takes its labels', () => {
    renderThemed(
      <>
        <TablePagination {...paging} rowsPerPage={7} rowsPerPageOptions={[5, 10]} />
        <TablePagination
          {...paging}
          count={-1}
          page={1}
          rowsPerPageOptions={[{ label: 'Ten', value: 10 }]}
          displayedRowsLabel={({ from, to }) => `${from} to ${to}`}
          getItemAriaLabel={(type) => type}
          rowsPerPageLabel="Per page"
        />
      </>
    )
    expect(hostsOf('Pressable')[0]).toMatchObject({ accessibilityValue: { text: '7' } })
    expect(textOf('Per page')).toBeUndefined()
    expect(textOf('11 to 20')).toBeDefined()
    expect(names().slice(-2)).toEqual(['previous', 'next'])
  })

  it('disables every control', () => {
    renderThemed(<TablePagination {...paging} page={2} disabled />)
    expect(hostsOf('Pressable').every((props) => props.disabled === true)).toBe(true)
  })
})

describe('TablePaginationActions', () => {
  it('is a row of nav buttons, small by default, off at the ends', () => {
    const onPageChange = vi.fn()
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(
      <TablePaginationActions
        data-testid="actions"
        count={57}
        page={5}
        rowsPerPage={10}
        onPageChange={onPageChange}
        getItemAriaLabel={(type) => type}
        shouldShowFirstButton
        style={sheet.own}
      />
    )
    expect(painted('actions')).toMatchObject({ flexDirection: 'row', gap: 4, opacity: 0.5 })
    const [first, previous, next] = hostsOf('Pressable')
    expect(next.disabled).toBe(true)
    expect(painted(first).minWidth).toBe(28)
    call(first, 'onPress')
    call(previous, 'onPress')
    expect(onPageChange.mock.calls).toEqual([[0], [4]])
  })

  it('takes its own size, and pages forward', () => {
    const onPageChange = vi.fn()
    renderThemed(
      <TablePaginationActions
        count={57}
        page={0}
        rowsPerPage={10}
        onPageChange={onPageChange}
        getItemAriaLabel={(type) => type}
        size="lg"
        shouldShowLastButton
      />
    )
    const items = hostsOf('Pressable')
    expect(painted(items[0]).minWidth).toBe(40)
    expect(items[1]['aria-label']).toBe('next')
    call(items[1], 'onPress')
    expect(onPageChange).toHaveBeenCalledWith(1)
  })
})

describe('the data side', () => {
  const rows = [
    { name: 'b', n: 2 },
    { name: 'a', n: 3 },
    { name: 'c', n: 1 },
  ]

  function Demo() {
    const sort = useTableSort(['name', 'n'] as const)
    const pagination = useTablePagination({ defaultRowsPerPage: 2 })
    const selection = useTableSelection(rows.map((row) => row.name))
    return (
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>
              <TableSortLabel data-testid="sort-name" {...sort.name}>
                Name
              </TableSortLabel>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableControl data={rows} sort={sort} pagination={pagination}>
            {(row) => (
              <TableRow
                key={row.name}
                isSelected={selection.isSelected(row.name)}
                onClick={selection.row(row.name).onChange}
                data-testid={`row-${row.name}`}
              >
                <TableCell>{row.name}</TableCell>
              </TableRow>
            )}
          </TableControl>
        </TableBody>
      </Table>
    )
  }

  it("sorts, pages and selects with the web's hooks", () => {
    const { container } = renderThemed(<Demo />)
    expect(container.textContent).toBe('Nameba')
    act(() => call('sort-name', 'onPress'))
    expect(container.textContent).toBe('Namecb')
    act(() => call('row-c', 'onPress'))
    expect(painted('row-c').backgroundColor).toBe(palette.primary.dark)
  })
})
