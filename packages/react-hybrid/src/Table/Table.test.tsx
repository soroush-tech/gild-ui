import { createElement, type ComponentType, type ReactNode } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { resetForTests } from '@umber-style/react-hybrid/testing'
import { hostsOf, painted } from '#react-native-stand-in'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { animated } from '../animated'
import { configure } from '../engine'
import { Typography } from '../Typography'
import { Table } from './Table'
import { TableCell } from './TableCell'
import { TableContainer } from './TableContainer'
import { TableRow } from './TableRow'
import { TableBody, TableFooter, TableHead } from './TableSection'
import { TableSortLabel } from './TableSortLabel'

const { palette, border, background, text } = darkTheme
const hex = (color: string | undefined) => String(color).toLowerCase()
const px = (length: string | number) => Number.parseFloat(String(length))

const { padded, rounded, wide, tinted } = StyleSheet.create({
  padded: { paddingTop: 12 },
  rounded: { opacity: 0.5 },
  wide: { minWidth: 900 },
  tinted: { opacity: 0.25 },
})

/** The style of the text a phone draws for `content` (the last drawn); the web's text is the cell's own. */
const phoneText = (content: string) => {
  const drawn = hostsOf('Text').filter((props) => props.children === content)
  const props = drawn.at(-1)
  if (props === undefined) throw new Error(`No text drawn for "${content}".`)
  return props
}

/** What a phone's text of `content` is drawn in: its colour (lower case) and type, and its lines. */
const textLook = (content: string): Record<string, unknown> => {
  const props = phoneText(content)
  const { color, ...style } = painted(props)
  return {
    ...style,
    color: typeof color === 'string' ? color.toLowerCase() : color,
    numberOfLines: props.numberOfLines,
  }
}

const simple = (tableProps: Record<string, unknown> = {}) => (
  <Table data-testid="table" {...tableProps}>
    <TableHead data-testid="head">
      <TableRow data-testid="head-row">
        <TableCell data-testid="name-head">Name</TableCell>
        <TableCell data-testid="row-head" scope="row">
          Kind
        </TableCell>
      </TableRow>
    </TableHead>
    <TableBody data-testid="body">
      <TableRow data-testid="row">
        <TableCell data-testid="cell">Ada</TableCell>
        <TableCell data-testid="kind">Person</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter data-testid="footer">
      <TableRow>
        <TableCell data-testid="foot">Total</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
)

describe('Table', () => {
  it("is the web's table markup, and a table of rows and cells to a phone's screen reader", () => {
    renderThemed(simple())
    const parts = [
      'table',
      'head',
      'head-row',
      'name-head',
      'row-head',
      'body',
      'cell',
      'footer',
      'foot',
    ]
    expect(parts.map(platform.hostName)).toEqual(
      platform.select({
        web: ['table', 'thead', 'tr', 'th', 'th', 'tbody', 'td', 'tfoot', 'td'],
        native: Array.from(parts, () => 'View'),
      })
    )
    expect(parts.map((part) => platform.hostProps(part).role)).toEqual(
      platform.select<unknown[]>({
        web: Array.from(parts, () => undefined),
        native: [
          'table',
          'rowgroup',
          'row',
          'columnheader',
          'rowheader',
          'rowgroup',
          'cell',
          'rowgroup',
          'cell',
        ],
      })
    )
    expect(['name-head', 'row-head', 'cell'].map((part) => platform.hostProps(part).scope)).toEqual(
      platform.select({ web: ['col', 'row', undefined], native: [undefined, undefined, undefined] })
    )
    expect(platform.textOf('table')).toBe('NameKindAdaPersonTotal')
  })

  it('is framed in its border colour, which every border inside takes on the web', () => {
    renderThemed(simple({ borderColor: 'primary' }))
    expect(platform.painted('table')).toMatchObject({
      borderWidth: px(darkTheme.borderWidths.thin),
      borderColor: hex(border.primary),
      ...platform.select<Record<string, unknown>>({
        web: { borderTopStyle: 'solid', borderCollapse: 'collapse' },
        native: { borderStyle: 'solid', flexDirection: 'column' },
      }),
    })
    // A cell's row divider: the table's colour by the cascade on the web, given on a phone.
    expect(platform.painted('cell')).toMatchObject({
      borderBottomWidth: px(darkTheme.borderWidths.thin),
      borderBottomColor: hex(border.primary),
      ...platform.select<Record<string, unknown>>({
        web: { borderBottomStyle: 'solid' },
        native: { flexDirection: 'row', flexGrow: 1, flexBasis: 0 },
      }),
    })
  })

  it('clips a rounded frame, and takes its style props, its style and the theme', () => {
    const theme = {
      ...darkTheme,
      components: { Table: { styleOverrides: { root: { opacity: 0.5 } } } },
    }
    renderThemed(simple({ borderRadius: 'md', bg: 'paper', style: padded }), theme)
    expect(platform.painted('table')).toMatchObject({
      overflow: 'hidden',
      paddingTop: 12,
      opacity: 0.5,
      backgroundColor: hex(background.paper),
      ...platform.select<Record<string, unknown>>({
        web: { borderCollapse: 'separate' },
        native: {},
      }),
    })
    // The border colour falls back to the theme's light one.
    expect(platform.painted('table').borderColor).toBe(
      platform.select({ web: 'rgba(255, 255, 255, 0.1)', native: hex(border.light) })
    )
  })

  it('keeps its head at the top: a sticky head cell on the web, a scroll view of sections on a phone', () => {
    renderThemed(simple({ hasStickyHeader: true }))
    expect(platform.painted('name-head')).toMatchObject({
      backgroundColor: hex(background.paper),
      ...platform.select<Record<string, unknown>>({
        web: { position: 'sticky', top: 0 },
        native: {},
      }),
    })
    expect(platform.painted('cell').backgroundColor).toBe(
      platform.select({ web: 'rgba(0, 0, 0, 0)', native: undefined })
    )
    expect(hostsOf('ScrollView').map(({ stickyHeaderIndices }) => stickyHeaderIndices)).toEqual(
      platform.select({ web: [], native: [[0]] })
    )
  })

  it('has nothing to keep without a head', () => {
    renderThemed(
      <Table hasStickyHeader>
        <TableBody>
          <TableRow>
            <TableCell data-testid="cell">Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(hostsOf('ScrollView')).toEqual([])
    expect(platform.textOf('cell')).toBe('Ada')
  })

  it('gives its cells their size, padding and ellipsis, which their own props win over', () => {
    renderThemed(
      <Table size="sm" cellPadding="none" hasEllipsis align="center">
        <TableBody>
          <TableRow>
            <TableCell data-testid="table-look">Clipped</TableCell>
            <TableCell
              data-testid="own-look"
              size="md"
              cellPadding="normal"
              hasEllipsis={false}
              align="right"
            >
              Own
            </TableCell>
            <TableCell data-testid="justified" align="justify">
              Spread
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(platform.painted('table-look')).toMatchObject({
      paddingTop: 0,
      paddingLeft: 0,
      ...platform.select<Record<string, unknown>>({
        web: { fontSize: 12, textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'center' },
        native: { justifyContent: 'center' },
      }),
    })
    expect(platform.painted('own-look')).toMatchObject({
      paddingTop: px(darkTheme.space[1]),
      paddingLeft: px(darkTheme.space[2]),
      ...platform.select<Record<string, unknown>>({
        web: { fontSize: 14, textAlign: 'right' },
        native: { justifyContent: 'flex-end' },
      }),
    })
    expect(platform.painted('justified').justifyContent).toBe(
      platform.select({ web: 'normal', native: 'flex-start' })
    )
    if (platform.platform === 'native') {
      expect(textLook('Clipped')).toMatchObject({
        fontSize: 12,
        textAlign: 'center',
        numberOfLines: 1,
      })
      expect(textLook('Own')).toMatchObject({
        fontSize: 14,
        textAlign: 'right',
        numberOfLines: undefined,
      })
    }
  })
})

describe('TableContainer', () => {
  it('scrolls a wide table sideways, the table in it at least as wide on a phone', () => {
    renderThemed(
      <TableContainer data-testid="container" maxHeight="300px">
        {simple()}
      </TableContainer>
    )
    platform.layout('container', { width: 320, height: 300 })
    expect(platform.hostName('container')).toBe(
      platform.select({ web: 'div', native: 'ScrollView' })
    )
    expect(platform.painted('container')).toMatchObject({
      maxHeight: 300,
      ...platform.select<Record<string, unknown>>({
        web: { overflowX: 'auto', overflowY: 'visible' },
        native: { flexGrow: 0 },
      }),
    })
    expect(platform.hostProps('container').horizontal).toBe(
      platform.select({ web: undefined, native: true })
    )
    expect(platform.painted('table').minWidth).toBe(
      platform.select<unknown>({ web: 'auto', native: 320 })
    )
  })

  it('takes the style of the table in it, which a phone scrolls when it is wider', () => {
    renderThemed(
      <TableContainer>
        <Table data-testid="table" style={wide}>
          <TableBody />
        </Table>
      </TableContainer>
    )
    expect(platform.painted('table').minWidth).toBe(900)
  })
})

describe('the sections', () => {
  it('give their cells their text colour, and take their style props and the theme', () => {
    const theme = {
      ...darkTheme,
      components: { TableHead: { styleOverrides: { root: { opacity: 0.5 } } } },
    }
    renderThemed(
      <Table>
        <TableHead data-testid="head" color="secondary" bg="paper" style={tinted}>
          <TableRow>
            <TableCell data-testid="head-cell">Name</TableCell>
          </TableRow>
        </TableHead>
        <TableBody data-testid="body" as="div">
          <TableRow>
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
      theme
    )
    expect(platform.painted('head')).toMatchObject({
      opacity: 0.25,
      backgroundColor: hex(background.paper),
      ...platform.select<Record<string, unknown>>({
        web: { color: hex(text.secondary) },
        native: {},
      }),
    })
    expect(platform.hostName('body')).toBe(platform.select({ web: 'div', native: 'View' }))
    if (platform.platform === 'native') {
      expect(textLook('Name')).toMatchObject({ color: hex(text.secondary), fontWeight: 700 })
      expect(textLook('Ada').fontWeight).toBeUndefined()
    }
  })
})

describe('TableCell', () => {
  it('spans its columns: an attribute on the web, a share of its row on a phone', () => {
    renderThemed(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell data-testid="wide" colSpan={2}>
              Wide
            </TableCell>
            <TableCell data-testid="head" variant="head">
              Head
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(platform.hostProps('wide').colspan).toBe(
      platform.select({ web: '2', native: undefined })
    )
    expect(platform.painted('wide').flexGrow).toBe(platform.select({ web: 0, native: 2 }))
    expect(platform.hostName('head')).toBe(platform.select({ web: 'th', native: 'View' }))
    expect(platform.hostProps('head').role).toBe(
      platform.select({ web: undefined, native: 'columnheader' })
    )
  })

  it("says its sort: `aria-sort` on the web, the value to a phone's screen reader", () => {
    renderThemed(
      <Table>
        <TableHead>
          <TableRow>
            <TableCell data-testid="up" sortDirection="asc">
              Up
            </TableCell>
            <TableCell data-testid="down" sortDirection="desc">
              Down
            </TableCell>
            <TableCell data-testid="none">None</TableCell>
          </TableRow>
        </TableHead>
      </Table>
    )
    expect(platform.hostProps('up')['aria-sort']).toBe('ascending')
    expect(platform.hostProps('down')['aria-sort']).toBe('descending')
    expect(platform.hostProps('none')['aria-sort']).toBeUndefined()
    expect(['up', 'none'].map((part) => platform.hostProps(part).accessibilityValue)).toEqual(
      platform.select({ web: [undefined, undefined], native: [{ text: 'ascending' }, undefined] })
    )
  })

  it('takes its colour, its typography on the web, its overrides and an element as its content', () => {
    renderThemed(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell data-testid="cell" color="error" fontWeight="bold" style={padded}>
              Late
            </TableCell>
            <TableCell data-testid="element">
              <TableSortLabel data-testid="label">Sort</TableSortLabel>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(platform.painted('cell')).toMatchObject({
      paddingTop: 12,
      ...platform.select<Record<string, unknown>>({
        web: { color: hex(text.error), fontWeight: 700 },
        native: {},
      }),
    })
    if (platform.platform === 'native') expect(textLook('Late').color).toBe(hex(text.error))
    expect(platform.textOf('element')).toBe('Sort')
  })

  it('stands alone outside a table, in the theme default size and the light divider', () => {
    renderThemed(
      createElement(TableCell as ComponentType<Record<string, unknown>>, {
        'data-testid': 'cell',
        children: 'Alone',
      })
    )
    expect(platform.painted('cell')).toMatchObject({ paddingTop: px(darkTheme.space[1]) })
    expect(platform.painted('cell').borderBottomColor).toBe(
      platform.select({
        web: platform.painted('cell').borderBottomColor,
        native: hex(border.light),
      })
    )
    expect(platform.painted('cell').justifyContent).toBe(
      platform.select({ web: 'normal', native: 'flex-start' })
    )
  })
})

describe('TableRow', () => {
  it('fills when selected, and its cells take the contrast text', () => {
    renderThemed(
      <Table color="primary">
        <TableBody>
          <TableRow data-testid="row" isSelected>
            <TableCell>Chosen</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(platform.painted('row')).toMatchObject({
      backgroundColor: hex(palette.primary.dark),
      ...platform.select<Record<string, unknown>>({
        web: { color: hex(palette.primary.contrastText) },
        native: { flexDirection: 'row' },
      }),
    })
    if (platform.platform === 'native')
      expect(textLook('Chosen').color).toBe(hex(palette.primary.contrastText))
  })

  it("takes the theme's default colour, its own colour, its style props and its overrides", () => {
    const theme = { ...darkTheme, defaults: { ...darkTheme.defaults, color: 'secondary' as const } }
    renderThemed(
      <Table>
        <TableBody>
          <TableRow data-testid="default" isSelected>
            <TableCell>One</TableCell>
          </TableRow>
          <TableRow data-testid="own" color="error" isSelected bg="paper" style={rounded}>
            <TableCell>Two</TableCell>
          </TableRow>
          <TableRow data-testid="plain">
            <TableCell>Three</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
      theme
    )
    expect(platform.painted('default').backgroundColor).toBe(hex(palette.secondary.dark))
    expect(platform.painted('own')).toMatchObject({
      backgroundColor: hex(background.paper),
      opacity: 0.5,
    })
    if (platform.platform === 'native') {
      expect(textLook('Two').color).toBe(hex(palette.error.contrastText))
      expect(textLook('Three').color).toBe(hex(text.initial))
    }
  })

  it('takes a press, which makes it pressable on a phone, shaded while pressed when hoverable', () => {
    const onClick = vi.fn()
    renderThemed(
      <Table>
        <TableBody>
          <TableRow data-testid="row" isHoverable onClick={onClick}>
            <TableCell>Open</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    expect(platform.hostName('row')).toBe(platform.select({ web: 'tr', native: 'Pressable' }))
    expect(platform.hostProps('row').role).toBe(platform.select({ web: undefined, native: 'row' }))
    platform.pressIn('row')
    expect(platform.painted('row').backgroundColor).toBe(
      platform.select({ web: 'rgba(0, 0, 0, 0)', native: hex(palette.primary.light) })
    )
    platform.pressOut('row')
    platform.press('row')
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('TableSortLabel', () => {
  const header = (label: ReactNode, tableProps: Record<string, unknown> = {}) =>
    renderThemed(
      <Table {...tableProps}>
        <TableHead>
          <TableRow>
            <TableCell>{label}</TableCell>
          </TableRow>
        </TableHead>
      </Table>
    )
  const icon = () => {
    const slots = { icon: { 'data-testid': 'icon' } }
    return slots
  }

  it('is a button with its label and a hidden arrow, turned over for a descending sort', () => {
    header(
      <TableSortLabel data-testid="label" direction="desc" slotProps={icon()}>
        Name
      </TableSortLabel>
    )
    expect(platform.hostName('label')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.hostProps('label').type).toBe(
      platform.select({ web: 'button', native: undefined })
    )
    expect(platform.hostProps('label').role).toBe(
      platform.select({ web: undefined, native: 'button' })
    )
    expect(platform.painted('icon')).toMatchObject({ opacity: 0, transform: 'rotate(180deg)' })
    expect(platform.textOf('label')).toBe('Name')
    // The size of the label's text: `1em` on the web, the cell's size on a phone.
    expect(platform.painted('icon').width).toBe(14)
  })

  it('shows the active arrow, and dims the others its table keeps in view', () => {
    header(
      <>
        <TableSortLabel isActive slotProps={{ icon: { 'data-testid': 'active' } }}>
          Name
        </TableSortLabel>
        <TableSortLabel slotProps={{ icon: { 'data-testid': 'kept' } }}>Kind</TableSortLabel>
        <TableSortLabel
          shouldHideSortIcon
          slotProps={{ icon: { 'data-testid': 'hidden' } }}
          iconName="expand_more"
        >
          Age
        </TableSortLabel>
      </>,
      { shouldHideSortIcon: false, size: 'sm' }
    )
    expect(platform.painted('active')).toMatchObject({ opacity: 1, transform: 'rotate(0deg)' })
    expect(platform.painted('kept').opacity).toBe(0.5)
    expect(platform.painted('hidden').opacity).toBe(0)
  })

  it('takes a press, the overrides of its slots and its own icon props', () => {
    const onClick = vi.fn()
    header(
      <TableSortLabel
        data-testid="label"
        onClick={onClick}
        style={padded}
        iconProps={{ style: tinted }}
        slotProps={{ root: { style: rounded }, icon: { 'data-testid': 'icon' } }}
      >
        <Typography as="span">Name</Typography>
      </TableSortLabel>
    )
    platform.press('label')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(platform.painted('label')).toMatchObject({ paddingTop: 12, opacity: 0.5 })
    expect(platform.painted('icon').opacity).toBe(0.25)
    expect(platform.hostProps('icon').class).toEqual(
      platform.select({ web: expect.stringContaining('sort-icon'), native: undefined })
    )
  })

  /** The motion drawn on the element of a test id: the property on the web, the whole of it on a phone. */
  const motionOf = (testId: string) =>
    platform.select({
      web: () => platform.painted(testId).transitionProperty,
      native: () => platform.painted(testId).transition,
    })()

  // The arrow turns and fades by a transform and an opacity the web's transition and a phone's motion
  // driver both ease; named in an object style, an animated view from its first render.
  it('turns and fades its arrow over 200 ms, on a phone too', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    header(
      <TableSortLabel isActive direction="desc" slotProps={{ icon: { 'data-testid': 'icon' } }}>
        Name
      </TableSortLabel>
    )
    expect(motionOf('icon')).toBe(
      platform.select({
        web: 'transform, opacity',
        native: 'transform 200ms ease, opacity 200ms ease',
      })
    )
    expect(warn.mock.calls.flat().join('\n')).not.toContain(
      'no object style of the component names one'
    )
    warn.mockRestore()
  })
})
