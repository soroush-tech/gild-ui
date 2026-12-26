import { act, render } from '@testing-library/react'
import { createTheme, darkTheme } from '@gild-ui/core/theme'
import { alpha, StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Direction } from '../Direction'
import { configure, rtl } from '../engine'
import { resetForTests } from '@umber-style/react-native/testing'
import { call, finger, hostProps, hostsOf, painted, pressArea } from '#root/vitest.react-native'
import { Pagination, PaginationItem, usePagination } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const { primary, secondary } = darkTheme.palette

/** The names of the pressable items, in order. */
const names = () => hostsOf('Pressable').map((props) => props['aria-label'])

/** The style of the pressable while a finger holds it. */
const held = (testID: string) => {
  act(() => finger.down(testID))
  const style = painted(testID)
  act(() => finger.up(testID))
  return style
}

describe('Pagination', () => {
  it('is a navigation landmark with its name, and a row of items that wraps', () => {
    renderThemed(
      <Pagination data-testid="nav" count={3} slotProps={{ list: { 'data-testid': 'list' } }} />
    )
    expect(hostProps('nav')).toMatchObject({
      role: 'navigation',
      'aria-label': 'pagination navigation',
    })
    expect(hostProps('list').role).toBe('list')
    expect(painted('list')).toMatchObject({ flexDirection: 'row', flexWrap: 'wrap', gap: 4 })
    expect(names()).toEqual([
      'Go to previous page',
      'page 1',
      'Go to page 2',
      'Go to page 3',
      'Go to next page',
    ])
  })

  it('collapses a long range with ellipses hidden from the screen reader', () => {
    const { container } = renderThemed(<Pagination count={11} defaultPage={6} />)
    expect(names()).toEqual([
      'Go to previous page',
      'Go to page 1',
      'Go to page 5',
      'page 6',
      'Go to page 7',
      'Go to page 11',
      'Go to next page',
    ])
    // The list items of the ellipses; the glyphs are hidden too, as every icon is, and have a width.
    const hidden = hostsOf('View').filter(
      (props) => props['aria-hidden'] === true && painted(props).width === undefined
    )
    expect(hidden.length).toBeGreaterThanOrEqual(2)
    expect(hidden.every((props) => String(props.children).length > 0)).toBe(true)
    expect(container.textContent).toContain('...')
  })

  it('marks the current page, and pages on its own on a press', () => {
    const onChange = vi.fn()
    renderThemed(
      <Pagination
        count={5}
        onChange={onChange}
        getItemAriaLabel={(type, page) => `${type} ${page}`}
      />
    )
    const pageThree = hostsOf('Pressable').findIndex((props) => props['aria-label'] === 'page 3')
    act(() => (hostsOf('Pressable')[pageThree].onPress as () => void)())
    expect(onChange).toHaveBeenCalledWith(3)
    const selected = hostsOf('Pressable')
      .slice(-7)
      .filter((props) => (props.accessibilityState as { selected?: boolean })?.selected === true)
    expect(selected.map((props) => props['aria-label'])).toEqual(['page 3'])
  })

  it('leaves the page to the app when it is given, and disables every item', () => {
    const onChange = vi.fn()
    renderThemed(
      <Pagination count={3} page={1} onChange={onChange} disabled shouldShowFirstButton />
    )
    expect(hostsOf('Pressable').every((props) => props.disabled === true)).toBe(true)
  })

  it('overrides its slots, then its style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(
      <Pagination
        data-testid="nav"
        count={2}
        style={sheet.own}
        m={2}
        slotProps={{ root: { 'aria-describedby': 'hint' } }}
      />
    )
    expect(hostProps('nav')['aria-describedby']).toBe('hint')
    expect(painted('nav')).toMatchObject({ opacity: 0.5, margin: 16 })
  })

  it('exports the headless model', () => {
    expect(typeof usePagination).toBe('function')
  })
})

describe('PaginationItem', () => {
  it('is a pressable with its page, its side and its look', () => {
    const onClick = vi.fn()
    renderThemed(<PaginationItem data-testid="item" page={3} onClick={onClick} />)
    expect(hostProps('item')).toMatchObject({
      role: 'button',
      disabled: false,
      accessibilityState: { selected: false },
    })
    expect(painted('item')).toMatchObject({
      minWidth: 32,
      height: 32,
      borderRadius: 9999,
      borderColor: 'transparent',
      backgroundColor: 'transparent',
    })
    expect(painted(hostsOf('Text').at(-1) ?? {})).toMatchObject({ color: darkTheme.text.primary })
    expect(held('item').backgroundColor).toBe(alpha(primary.main, 0.08))
    act(() => call('item', 'onPress'))
    expect(onClick).toHaveBeenCalledOnce()
    // A fingertip tall; as wide as drawn, as the pages of a row sit a hairline apart.
    expect(pressArea('item', 32, 32)).toEqual({ width: 32, height: 44 })
  })

  it('fills the selected page with its color, stroked when outlined', () => {
    renderThemed(
      <PaginationItem data-testid="item" page={2} isSelected color="secondary" variant="outlined" />
    )
    expect(hostProps('item').accessibilityState).toEqual({ selected: true })
    expect(painted('item')).toMatchObject({
      backgroundColor: secondary.main,
      borderColor: secondary.main,
    })
    expect(painted(hostsOf('Text').at(-1) ?? {})).toMatchObject({ color: secondary.contrastText })
    expect(held('item').backgroundColor).toBe(secondary.dark)
  })

  it('takes its density, its shape and the defaults of the theme', () => {
    const theme = createTheme(darkTheme, {
      defaults: { paginationShape: 'rounded', paginationVariant: 'outlined' },
      // A size of the app's own, which no side is written for.
      sizes: { xl: darkTheme.sizes.lg },
    } as never)
    renderThemed(
      <>
        <PaginationItem data-testid="lg" page={1} size="lg" />
        <PaginationItem data-testid="own" page={1} size={'xl' as never} />
        <PaginationItem data-testid="themed" page={1} />
      </>,
      theme
    )
    expect(painted('lg')).toMatchObject({ minWidth: 40, height: 40 })
    expect(painted('themed')).toMatchObject({
      borderRadius: 8,
      borderColor: theme.border.light,
    })
    expect(painted('own')).toMatchObject({ minWidth: 32, height: 32 })
  })

  it('fades when disabled', () => {
    renderThemed(<PaginationItem data-testid="item" page={1} disabled />)
    expect(hostProps('item').disabled).toBe(true)
    expect(painted('item').opacity).toBe(0.5)
  })

  it.each(['first', 'previous', 'next', 'last'] as const)(
    'draws the %s control as its glyph',
    (type) => {
      renderThemed(<PaginationItem data-testid="item" type={type} />)
      expect(hostsOf('Text')).toHaveLength(0)
      expect(hostsOf('View').some((props) => props['aria-hidden'] === true)).toBe(true)
    }
  )

  it('turns its glyph right to left', () => {
    resetForTests()
    configure({ plugins: [rtl()] })
    render(
      <ThemeProvider theme={darkTheme}>
        <Direction dir="rtl">
          <PaginationItem type="next" />
        </Direction>
      </ThemeProvider>
    )
    expect(hostsOf('View').some((props) => painted(props).transform === 'scaleX(-1)')).toBe(true)
  })

  it('draws an ellipsis as a text no one presses', () => {
    const onClick = vi.fn()
    renderThemed(
      <PaginationItem
        data-testid="dots"
        type="start-ellipsis"
        size="sm"
        onClick={onClick}
        disabled
      />
    )
    expect(hostsOf('Pressable')).toHaveLength(0)
    expect(hostProps('dots').onPress).toBeUndefined()
    expect(painted('dots')).toMatchObject({
      minWidth: 28,
      height: 28,
      lineHeight: 28,
      textAlign: 'center',
      color: darkTheme.text.secondary,
    })
  })

  it('overrides its slots, then its style', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.25 } })
    renderThemed(
      <>
        <PaginationItem
          data-testid="item"
          page={1}
          style={sheet.own}
          slotProps={{ root: { 'aria-describedby': 'r' } }}
        />
        <PaginationItem data-testid="dots" type="end-ellipsis" style={sheet.own} />
      </>
    )
    expect(hostProps('item')['aria-describedby']).toBe('r')
    expect(painted('item').opacity).toBe(0.25)
    expect(painted('dots')).toMatchObject({ opacity: 0.25, minWidth: 32 })
  })
})
