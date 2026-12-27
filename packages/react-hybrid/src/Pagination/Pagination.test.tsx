import { createTheme, darkTheme } from '@gild-ui/core/theme'
import { drawing } from '#root/test/drawing'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { alpha, StyleSheet } from '..'
import { View } from '../View'
import { Pagination, PaginationItem, usePagination } from '.'

const { primary, secondary } = darkTheme.palette
const sheet = StyleSheet.create({ faded: { opacity: 0.25 }, tight: { marginTop: 4 } })

/** The rules the web's engine wrote, as text: a state's look is a rule (`:hover`), not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheetOf) => [...sheetOf.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** The look while a press holds the item: a rule of the web (`:hover` and `:active`), the style of a phone while pressed. */
const heldLook = (testId: string, rule: RegExp) =>
  platform.select<() => unknown>({
    web: () => rule.test(webRules()),
    native: () => {
      platform.pressIn(testId)
      return platform.painted(testId).backgroundColor
    },
  })()

describe('Pagination', () => {
  it('is a navigation landmark with its name, and a list of items in a row that wraps', () => {
    renderThemed(
      <Pagination data-testid="nav" count={3} slotProps={{ list: { 'data-testid': 'list' } }} />
    )
    expect(platform.hostName('nav')).toBe(platform.select({ web: 'nav', native: 'View' }))
    expect(platform.hostProps('nav')).toMatchObject({ 'aria-label': 'pagination navigation' })
    expect(platform.hostProps('nav').role).toBe(
      platform.select({ web: undefined, native: 'navigation' })
    )
    expect(platform.hostName('list')).toBe(platform.select({ web: 'ul', native: 'View' }))
    expect(platform.hostProps('list').role).toBe(
      platform.select({ web: undefined, native: 'list' })
    )
    expect(platform.painted('list')).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 4,
    })
    expect(platform.textOf('list')).toBe('123')
  })

  it('names each item, and collapses a long range with ellipses', () => {
    const getItemAriaLabel = vi.fn((type: string, page: number | null) => `${type} ${page}`)
    renderThemed(
      <Pagination
        data-testid="nav"
        count={11}
        defaultPage={6}
        getItemAriaLabel={getItemAriaLabel}
        aria-label="results"
      />
    )
    expect(platform.hostProps('nav')['aria-label']).toBe('results')
    expect(platform.textOf('nav')).toBe('1...567...11')
    expect(getItemAriaLabel.mock.calls).toEqual([
      ['previous', 5, false],
      ['page', 1, false],
      ['page', 5, false],
      ['page', 6, true],
      ['page', 7, false],
      ['page', 11, false],
      ['next', 7, false],
    ])
  })

  it('overrides its slots, then its style, and reads its space props', () => {
    renderThemed(
      <Pagination
        data-testid="nav"
        count={2}
        m={2}
        style={sheet.faded}
        slotProps={{
          root: { 'aria-describedby': 'hint', style: sheet.tight },
          list: { 'data-testid': 'list', style: sheet.tight },
        }}
      />
    )
    expect(platform.hostProps('nav')['aria-describedby']).toBe('hint')
    expect(platform.painted('nav')).toMatchObject({ opacity: 0.25, marginTop: 4 })
    expect(platform.painted('list')).toMatchObject({ marginTop: 4 })
  })

  it('reads its space props last', () => {
    renderThemed(<Pagination data-testid="nav" count={2} m={2} />)
    expect(platform.painted('nav')).toMatchObject({ margin: 16 })
  })

  it('exports the headless model', () => {
    expect(typeof usePagination).toBe('function')
  })
})

describe('PaginationItem', () => {
  it('is a button with its page, its side and its look, and calls `onClick` on a press', () => {
    const onClick = vi.fn()
    renderThemed(<PaginationItem data-testid="item" page={3} onClick={onClick} />)
    expect(platform.hostName('item')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.hostProps('item')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { type: 'button' },
        native: { role: 'button', disabled: false },
      })
    )
    expect(platform.hostProps('item')['aria-current']).toBeUndefined()
    expect(platform.textOf('item')).toBe('3')
    expect(platform.painted('item')).toMatchObject({ minWidth: 32, height: 32, borderRadius: 9999 })
    // On a phone a fingertip tall; as wide as drawn, as the pages of a row sit a hairline apart.
    expect(platform.pressArea('item', 32, 32)).toEqual(
      platform.select({ web: { width: 32, height: 32 }, native: { width: 32, height: 44 } })
    )
    platform.press('item')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('tints itself under the pointer and while pressed', () => {
    renderThemed(<PaginationItem data-testid="item" page={3} />)
    expect(heldLook('item', /:hover\s*\{\s*background-color:/)).toEqual(
      platform.select<unknown>({ web: true, native: alpha(primary.main, 0.08) })
    )
  })

  it('is the current page, filled with its colour and stroked when outlined', () => {
    renderThemed(
      <PaginationItem data-testid="item" page={2} isSelected color="secondary" variant="outlined" />
    )
    expect(platform.hostProps('item')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-current': 'page' },
        native: { 'aria-selected': true },
      })
    )
    expect(platform.painted('item')).toMatchObject({
      backgroundColor: secondary.main.toLowerCase(),
      borderColor: secondary.main.toLowerCase(),
    })
    expect(heldLook('item', /:active\s*\{\s*background-color:/)).toEqual(
      platform.select<unknown>({ web: true, native: secondary.dark.toLowerCase() })
    )
  })

  it('takes its density, its shape and the defaults of the theme', () => {
    const theme = createTheme(darkTheme, {
      defaults: { paginationShape: 'rounded', paginationVariant: 'outlined', color: 'secondary' },
      // A size of the app's own, which no side is written for.
      sizes: { xl: darkTheme.sizes.lg },
    } as never)
    renderThemed(
      <>
        <PaginationItem data-testid="sm" page={1} size="sm" />
        <PaginationItem data-testid="lg" page={1} size="lg" />
        <PaginationItem data-testid="own" page={1} size={'xl' as never} />
        <PaginationItem data-testid="themed" page={1} />
        <PaginationItem data-testid="chosen" page={1} isSelected />
        <PaginationItem data-testid="text" page={1} variant="text" />
      </>,
      theme
    )
    expect(platform.painted('sm')).toMatchObject({ minWidth: 28, height: 28, fontSize: 12 })
    expect(platform.painted('lg')).toMatchObject({ minWidth: 40, height: 40, fontSize: 14 })
    expect(platform.painted('own')).toMatchObject({ minWidth: 32, height: 32 })
    expect(platform.painted('themed').borderRadius).toBe(8)
    // Outlined by the theme's default: a border of its own colour, not the transparent one of `text`.
    expect(platform.painted('themed').borderColor).not.toBe(platform.painted('text').borderColor)
    expect(platform.painted('chosen')).toMatchObject({
      backgroundColor: theme.palette.secondary.main.toLowerCase(),
    })
  })

  it('fades when disabled, and takes no press', () => {
    const onClick = vi.fn()
    renderThemed(<PaginationItem data-testid="item" page={1} disabled onClick={onClick} />)
    expect(platform.hostProps('item')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { disabled: '' },
        native: { disabled: true },
      })
    )
    expect(platform.painted('item').opacity).toBe(0.5)
    platform.select({ web: () => platform.press('item'), native: () => {} })()
    expect(onClick).not.toHaveBeenCalled()
    // A phone's press tints nothing; the web writes no rule of the pointer for a disabled item.
    platform.pressIn('item')
    expect(platform.painted('item').backgroundColor).toBe(
      platform.select({ web: 'rgba(0, 0, 0, 0)', native: 'transparent' })
    )
  })

  it.each(['first', 'previous', 'next', 'last'] as const)(
    'draws the %s control as its glyph',
    (type) => {
      renderThemed(<PaginationItem data-testid="item" type={type} size="lg" />)
      expect(platform.textOf('item')).toBe('')
      expect(drawing('item')[0].name).toBe('svg')
    }
  )

  it('draws the glyph of a density a theme adds', () => {
    const theme = createTheme(darkTheme, { sizes: { xl: darkTheme.sizes.lg } } as never)
    renderThemed(<PaginationItem data-testid="item" type="next" size={'xl' as never} />, theme)
    expect(drawing('item')[0].name).toBe('svg')
  })

  it('is a link to the screen reader when a router link takes its place', () => {
    renderThemed(<PaginationItem data-testid="item" page={2} as={View} isSelected />)
    expect(platform.hostProps('item').role).toBe('link')
    expect(platform.textOf('item')).toBe('2')
  })

  it('draws an ellipsis as a text no one presses', () => {
    const onClick = vi.fn()
    renderThemed(
      <PaginationItem
        data-testid="dots"
        type="end-ellipsis"
        onClick={onClick}
        disabled
        style={sheet.faded}
        slotProps={{ ellipsis: { style: sheet.tight } }}
      />
    )
    expect(platform.hostName('dots')).toBe(platform.select({ web: 'span', native: 'Text' }))
    expect(platform.textOf('dots')).toBe('...')
    expect(platform.hostProps('dots').onPress).toBeUndefined()
    expect(platform.hostProps('dots').disabled).toBeUndefined()
    expect(platform.painted('dots')).toMatchObject({
      minWidth: 32,
      height: 32,
      textAlign: 'center',
      opacity: 0.25,
      marginTop: 4,
      color: darkTheme.text.secondary.toLowerCase(),
    })
    expect(platform.painted('dots').lineHeight).toBe(
      platform.select<unknown>({ web: 'normal', native: 32 })
    )
  })

  it('takes the looks of `theme.components.PaginationItem`, then its slot and `style`', () => {
    const theme = {
      ...darkTheme,
      components: {
        PaginationItem: { styleOverrides: { root: { marginTop: 2 }, ellipsis: { marginTop: 6 } } },
      },
    }
    renderThemed(
      <>
        <PaginationItem data-testid="item" page={1} />
        <PaginationItem data-testid="dots" type="start-ellipsis" />
        <PaginationItem
          data-testid="own"
          page={1}
          style={sheet.faded}
          slotProps={{ root: { style: sheet.tight, 'aria-describedby': 'hint' } }}
        />
      </>,
      theme
    )
    expect(platform.painted('item').marginTop).toBe(2)
    expect(platform.painted('dots').marginTop).toBe(6)
    expect(platform.painted('own')).toMatchObject({ marginTop: 4, opacity: 0.25 })
    expect(platform.hostProps('own')['aria-describedby']).toBe('hint')
  })

  it('draws the keyboard focus ring in the theme primary colour', () => {
    renderThemed(<PaginationItem data-testid="item" page={1} />)
    platform.focus('item')
    expect(
      platform.select<unknown>({
        web: /:focus-visible\s*\{\s*outline-width:\s*2px/.test(webRules()),
        native: platform.painted('item'),
      })
    ).toEqual(
      platform.select({
        web: true,
        native: expect.objectContaining({
          outlineWidth: 2,
          outlineColor: primary.main.toLowerCase(),
        }),
      })
    )
  })
})
