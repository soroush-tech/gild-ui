import { createElement, createRef, type ComponentType } from 'react'
import { resetForTests } from 'umber-style/testing'
import { act, fireEvent, screen } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import type { TabsActions } from '@gild-ui/shared/props/Tabs'
import { hostsOf } from '#react-native-stand-in'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { written } from '#root/test/written'
import { animated } from '#src/animated'
import { configure, rtl } from '#src/engine'
import { overlay } from '#root/test/overlay'
import { BaseView, scrollTo, type LayoutEvent } from '#src/base'
import { styled } from '#src/style/styled'
import { Direction } from '#src/Direction'
import { Tab } from '../Tab'
import { useTabLayout } from '../TabsContext'
import { TabScrollButton } from '../TabScrollButton'
import { TabsOverflowMenu } from './TabsOverflowMenu'
import { Tabs, type TabsProps } from '.'

// The scrolls a row asks for, recorded: a phone's stand-in scroll view holds no instance to scroll.
vi.mock('#src/base/scrollTo', () => ({ scrollTo: vi.fn(), scrollIntoView: vi.fn() }))

// A row of the menu of the tabs that don't fit, or of a submenu there, is given a test id by its value.
vi.mock('#src/MenuItem/MenuItem', async (importOriginal) => {
  const real = await importOriginal<typeof import('#src/MenuItem/MenuItem')>()
  type Props = Parameters<typeof real.MenuItem>[0]
  return {
    ...real,
    MenuItem: (props: Props) =>
      createElement(real.MenuItem, { 'data-testid': `row ${String(props.value)}`, ...props }),
  }
})

// A view a test gives a test id, on either platform.
const Box = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>

const { palette, border, background } = darkTheme
const hex = (color: string | undefined) => String(color).toLowerCase()

const SLOTS = ['root', 'indicator', 'startContent', 'endContent', 'overflowButton'] as const
const slotProps = Object.fromEntries(SLOTS.map((slot) => [slot, { 'data-testid': slot }]))
const VALUES = ['a', 'b', 'c'] as const

const row = (props: Partial<TabsProps> = {}) => (
  <Tabs aria-label="Items" data-testid="list" slotProps={slotProps} {...props}>
    {VALUES.map((value) => (
      <Tab
        key={value}
        value={value}
        label={value.toUpperCase()}
        data-testid={value}
        disabled={value === 'c' && props.id === 'with-disabled'}
        slotProps={{ root: { 'data-testid': `${value} root` } }}
      />
    ))}
  </Tabs>
)

/** How long the list is laid out, along the row (or down a column). */
const ROOM = 300
/**
 * Lays the tabs out along the row, one after the other, each `width` long (or `height` down a column),
 * in a list `ROOM` long; each label fills its tab, which has no buttons beside it.
 */
const layOut = (widths: readonly number[], isVertical = false) => {
  let at = 0
  VALUES.forEach((value, index) => {
    const along = widths[index]
    platform.layout(
      `${value} root`,
      isVertical ? { y: at, width: 100, height: along } : { x: at, width: along, height: 40 }
    )
    platform.layout(
      value,
      isVertical ? { width: 100, height: along } : { width: along, height: 40 }
    )
    at += along
  })
  platform.layout('list', isVertical ? { width: 100, height: ROOM } : { width: ROOM, height: 40 })
}
/**
 * The stretch of the list the indicator covers: its box is as long as the list, scaled about its
 * middle and shifted, by a transform the web computes as text and a phone keeps as a list.
 */
const stretch = (room = ROOM) => {
  const { transform } = platform.painted('indicator')
  const [shift, scale] = platform.select({
    web: () => {
      const [, by, times] = /^translate[XY]\((-?[\d.]+)px\) scale[XY]\(([\d.]+)\)$/.exec(
        String(transform)
      )!
      return [Number(by), Number(times)]
    },
    native: () => (transform as Record<string, number>[]).map((step) => Object.values(step)[0]),
  })()
  // To a thousandth of a pixel: jsdom computes a number of a transform to six figures.
  const near = (value: number) => Math.round(value * 1000) / 1000
  return { start: near(room / 2 + shift - (room * scale) / 2), length: near(room * scale) }
}

/** The test id of the element the keyboard's focus is on: none on a phone. */
const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined
const onWeb = <T,>(value: T) => platform.select<T | undefined>({ web: value, native: undefined })

/** What the web's engine has written; a phone writes no rule. */
const writtenOnWeb = () =>
  platform.select({ web: written, native: () => ({ rules: 0, elements: 0 }) })()

/** The classes of the element of a test id on the web; a phone has none. */
const classesOf = (testId: string) =>
  platform.select({ web: () => screen.getByTestId(testId).className, native: () => '' })()

/** Whether the element of a test id is there. */
const has = (testId: string) => screen.queryByTestId(testId) !== null

/** A scrolling row's view is `view` long, holds `content`, and is scrolled `x` from its start edge. */
const scrollRow = ({ x = 0, content, view }: { x?: number; content: number; view: number }) => {
  const metrics = { x, content: { width: content, height: 40 }, view: { width: view, height: 40 } }
  platform.select({
    web: () => {
      screen.getByTestId('list').parentElement!.setAttribute('data-testid', 'scroller')
      platform.scroll('scroller', metrics)
    },
    native: () => {
      const props = hostsOf('ScrollView').at(-1)!
      act(() => {
        ;(props.onLayout as (event: unknown) => void)({
          nativeEvent: { layout: { x: 0, y: 0, ...metrics.view } },
        })
        ;(props.onContentSizeChange as (w: number, h: number) => void)(content, 40)
        ;(props.onScroll as (event: unknown) => void)({
          nativeEvent: {
            contentOffset: { x, y: 0 },
            contentSize: metrics.content,
            layoutMeasurement: metrics.view,
          },
        })
      })
    },
  })()
}

const scrolls = vi.mocked(scrollTo)
/** Where the row was last asked to scroll. */
const lastScroll = () => scrolls.mock.lastCall?.[1]
beforeEach(() => scrolls.mockClear())

describe('Tabs', () => {
  it('is a tablist of tabs, the selected one marked and alone in the tab order of the web', () => {
    renderThemed(row({ defaultValue: 'b' }))
    expect(platform.hostProps('list')).toMatchObject({
      role: 'tablist',
      'aria-label': 'Items',
      'aria-orientation': 'horizontal',
    })
    for (const value of VALUES) expect(platform.hostProps(value).role).toBe('tab')
    expect(String(platform.hostProps('b')['aria-selected'])).toBe('true')
    expect(String(platform.hostProps('a')['aria-selected'])).toBe('false')
    expect(platform.hostProps('b').tabindex).toBe(onWeb('0'))
    expect(platform.hostProps('a').tabindex).toBe(onWeb('-1'))
    // Without a TabContext there is no panel to point at.
    expect(platform.hostProps('a')['aria-controls']).toBeUndefined()
    expect(platform.painted('root')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'stretch',
      borderBottomWidth: 1,
      borderBottomColor: platform.select({
        web: 'rgba(255, 255, 255, 0.1)',
        native: hex(border.light),
      }),
    })
    expect(platform.painted('list')).toMatchObject({
      position: 'relative',
      flexDirection: 'row',
      justifyContent: 'flex-start',
      flexGrow: 1,
    })
  })

  it('selects a tab pressed, and tells onChange', () => {
    const onChange = vi.fn()
    renderThemed(row({ defaultValue: 'a', onChange }))
    platform.press('b')
    expect(onChange).toHaveBeenCalledWith('b')
    expect(String(platform.hostProps('b')['aria-selected'])).toBe('true')
  })

  it('keeps a controlled value until its owner changes it', () => {
    const onChange = vi.fn()
    const { rerender } = renderThemed(row({ value: 'a', onChange }))
    platform.press('b')
    expect(onChange).toHaveBeenCalledWith('b')
    expect(String(platform.hostProps('a')['aria-selected'])).toBe('true')
    rerender(row({ value: 'b', onChange }))
    expect(String(platform.hostProps('b')['aria-selected'])).toBe('true')
  })

  it('with none selected puts the first enabled tab in the tab order, and draws no indicator', () => {
    renderThemed(row())
    layOut([50, 60, 70])
    expect(platform.hostProps('a').tabindex).toBe(onWeb('0'))
    expect(has('indicator')).toBe(false)
  })

  it('places the indicator under the selected tab, by where it was laid out', () => {
    renderThemed(row({ defaultValue: 'b' }))
    layOut([50, 60, 70])
    expect(platform.painted('indicator')).toMatchObject({
      position: 'absolute',
      bottom: 0,
      height: 2,
      left: 0,
      right: 0,
      backgroundColor: hex(palette.primary.main),
    })
    // Where left: 50 and width: 60 put it.
    expect(stretch()).toEqual({ start: 50, length: 60 })
    expect(platform.hostProps('indicator')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    platform.press('c')
    expect(stretch()).toEqual({ start: 110, length: 70 })
    // A layout told again as it was changes nothing.
    platform.layout('c root', { x: 110, width: 70, height: 40 })
    expect(stretch()).toEqual({ start: 110, length: 70 })
  })

  it('spans the label of the selected tab, not the buttons beside it in its box', () => {
    renderThemed(row({ defaultValue: 'b' }))
    layOut([50, 60, 70])
    // The label sits a border in from its box's start, and its menu's and close buttons after it.
    platform.layout('b', { x: 1, y: 1, width: 40, height: 38 })
    expect(stretch()).toEqual({ start: 51, length: 40 })
    // Another tab, its label as far in.
    platform.press('c')
    platform.layout('c', { x: 1, y: 1, width: 30, height: 38 })
    expect(stretch()).toEqual({ start: 111, length: 30 })
  })

  it("spans a tab's whole box until its label tells its place", () => {
    // A tab that tells its box alone, as a phone's tab does before its label is laid out.
    function BoxOnly({ value }: Readonly<{ value: string }>) {
      const { report } = useTabLayout()
      return (
        <Box
          data-testid="box only"
          onLayout={(event: LayoutEvent) => report(value, event.nativeEvent.layout)}
        />
      )
    }
    renderThemed(
      <Tabs aria-label="Items" data-testid="list" slotProps={slotProps} defaultValue="z">
        <BoxOnly value="z" />
      </Tabs>
    )
    platform.layout('box only', { x: 50, width: 60, height: 40 })
    platform.layout('list', { width: ROOM, height: 40 })
    expect(stretch()).toEqual({ start: 50, length: 60 })
  })

  it('moves the indicator with a tab that moved without changing its size', () => {
    renderThemed(row({ defaultValue: 'b' }))
    layOut([50, 60, 70])
    // The tab before it grows: the web reads where each tab sits again, a phone tells the move itself.
    platform.select({
      web: () => {
        Object.defineProperty(screen.getByTestId('b root'), 'offsetLeft', {
          configurable: true,
          value: 80,
        })
      },
      native: () => platform.layout('b root', { x: 80, width: 60, height: 40 }),
    })()
    platform.layout('a root', { width: 80, height: 40 })
    expect(stretch()).toEqual({ start: 80, length: 60 })
  })

  it('moves the indicator through CSS variables on the web, writing no rule as it moves', () => {
    renderThemed(<Direction dir="rtl">{row({ defaultValue: 'b' })}</Direction>)
    layOut([50, 60, 70])
    const before = writtenOnWeb()
    const indicatorClasses = classesOf('indicator')
    for (let step = 1; step <= 20; step += 1) {
      layOut([40 + step, 60 + step, 70])
      platform.press(step % 2 === 0 ? 'b' : 'a')
    }
    expect(writtenOnWeb()).toEqual(before)
    expect(classesOf('indicator')).toBe(indicatorClasses)
    // Its place is told from the left edge, right to left too, and kept there.
    expect(stretch()).toEqual({ start: 60, length: 80 })
    platform.press('c')
    expect(stretch()).toEqual({ start: 140, length: 70 })
  })

  it('moves the indicator over a short time, but none on the web when less motion is asked', () => {
    renderThemed(row({ defaultValue: 'a' }))
    layOut([50, 60, 70])
    expect(platform.painted('indicator')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { transitionProperty: 'transform', transitionDuration: '0.15s' },
        // Without the engine's motion, a phone moves it at once.
        native: {},
      })
    )
  })

  it('moves the indicator by a transform alone: CSS on the web, the motion driver on a phone', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const orientation of ['horizontal', 'vertical'] as const) {
      const { unmount } = renderThemed(row({ defaultValue: 'b', orientation }))
      layOut([50, 60, 70], orientation === 'vertical')
      const painted = platform.painted('indicator')
      expect(platform.select({ web: painted.transitionProperty, native: painted.transition })).toBe(
        platform.select({ web: 'transform', native: 'transform 150ms ease' })
      )
      expect(stretch()).toEqual({ start: 50, length: 60 })
      unmount()
    }
    // Its move is named in an object style: a phone draws it as an animated view from its first render,
    // with no warning of a late move.
    expect(warn.mock.calls.flat().join('\n')).not.toContain(
      'no object style of the component names one'
    )
    warn.mockRestore()
  })

  it('keeps the move as it is right to left: the tab is told from the left, and the box is the same from either side', () => {
    // The page's (or the app's) direction, and the plugin that flips a translation under a Direction:
    // neither turns the move, which is a transform the platform never mirrors either.
    resetForTests()
    configure({ serverTheme: darkTheme, plugins: [rtl()] })
    overlay.setRtl()
    try {
      renderThemed(<Direction dir="rtl">{row({ defaultValue: 'b' })}</Direction>)
      layOut([50, 60, 70])
      expect(platform.painted('indicator')).toMatchObject({ left: 0, right: 0 })
      expect(stretch()).toEqual({ start: 50, length: 60 })
    } finally {
      overlay.setLtr()
    }
  })

  it('down a column places the indicator beside the selected tab, at its end side', () => {
    renderThemed(row({ defaultValue: 'b', orientation: 'vertical' }))
    layOut([40, 50, 60], true)
    expect(platform.hostProps('list')['aria-orientation']).toBe('vertical')
    expect(platform.painted('root')).toMatchObject({
      flexDirection: 'column',
      ...platform.select<Record<string, unknown>>({
        web: { borderInlineEndWidth: 1, borderBottomWidth: 0 },
        native: { borderEndWidth: 1, borderEndColor: hex(border.light), borderBottomWidth: 0 },
      }),
    })
    expect(platform.painted('list')).toMatchObject({ flexDirection: 'column' })
    expect(platform.painted('indicator')).toMatchObject({ top: 0, bottom: 0, width: 2 })
    // Where top: 40 and height: 50 put it.
    expect(stretch()).toEqual({ start: 40, length: 50 })
  })

  it('draws no indicator in the other looks', () => {
    renderThemed(row({ defaultValue: 'a', variant: 'boxed' }))
    layOut([50, 60, 70])
    expect(has('indicator')).toBe(false)
  })

  it('draws its looks: boxed tabs a little apart, the tonal container, the enclosed line in the accent', () => {
    const { unmount } = renderThemed(row({ variant: 'boxed', isCentered: true }))
    expect(platform.painted('list')).toMatchObject({ gap: 4, justifyContent: 'center' })
    expect(platform.painted('root')).not.toHaveProperty('borderBottomWidth', 1)
    unmount()
    const tonal = renderThemed(row({ variant: 'tonal' }))
    expect(platform.painted('root')).toMatchObject({
      ...platform.select<Record<string, unknown>>({
        web: { paddingTop: 4, paddingLeft: 4, borderTopLeftRadius: 999 },
        native: { padding: 4, borderRadius: 999 },
      }),
      backgroundColor: hex(background.secondary),
    })
    tonal.unmount()
    renderThemed(row({ variant: 'enclosed', color: 'secondary' }))
    expect(platform.painted('root')).toMatchObject({
      borderBottomWidth: 1,
      borderBottomColor: hex(palette.secondary.main),
    })
  })

  it('takes a ground of its own, and the space props', () => {
    renderThemed(row({ variant: 'tonal', bg: 'paper', p: 2 }))
    expect(platform.painted('root')).toMatchObject({
      backgroundColor: hex(background.paper),
      ...platform.select<Record<string, unknown>>({
        web: { paddingTop: 16 },
        native: { padding: 16 },
      }),
    })
  })

  it('holds content of its own before and after the tabs, a space from them', () => {
    const { unmount } = renderThemed(
      row({ startContent: 'Start', endContent: 'End', variant: 'tonal' })
    )
    expect(platform.textOf('startContent')).toBe('Start')
    expect(platform.painted('startContent')).toMatchObject({
      flexShrink: 0,
      alignItems: 'center',
      ...platform.select({ web: { paddingInlineEnd: 16 }, native: { paddingInlineEnd: 16 } }),
    })
    expect(platform.painted('endContent')).toMatchObject({ paddingInlineStart: 16 })
    unmount()
    renderThemed(row({ startContent: 'Start', endContent: 'End', orientation: 'vertical' }))
    expect(platform.painted('startContent')).toMatchObject({ paddingBottom: 16 })
    expect(platform.painted('endContent')).toMatchObject({ paddingTop: 16 })
  })

  it('walks its tabs by the arrows, Home and End on the web, the disabled one passed', () => {
    renderThemed(row({ defaultValue: 'a', id: 'with-disabled' }))
    platform.focus('a')
    platform.key('a', 'ArrowRight')
    expect(focused()).toBe(onWeb('b'))
    platform.key('b', 'ArrowRight')
    expect(focused()).toBe(onWeb('a'))
    platform.key('a', 'End')
    expect(focused()).toBe(onWeb('b'))
    platform.key('b', 'Home')
    expect(focused()).toBe(onWeb('a'))
  })

  it('mirrors the arrows of a row right to left, and walks a column down', () => {
    const { unmount } = renderThemed(<Direction dir="rtl">{row({ defaultValue: 'a' })}</Direction>)
    platform.focus('a')
    platform.key('a', 'ArrowLeft')
    expect(focused()).toBe(onWeb('b'))
    unmount()
    renderThemed(row({ defaultValue: 'a', orientation: 'vertical' }))
    platform.focus('a')
    platform.key('a', 'ArrowDown')
    expect(focused()).toBe(onWeb('b'))
  })

  it('selects as the focus moves, with shouldSelectOnFocus', () => {
    const onChange = vi.fn()
    renderThemed(row({ defaultValue: 'a', shouldSelectOnFocus: true, onChange }))
    platform.focus('a')
    expect(onChange).not.toHaveBeenCalled()
    platform.focus('b')
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('as a navigation, is the nav itself, its tabs buttons, the current page marked', () => {
    renderThemed(row({ as: 'nav', defaultValue: 'a' }))
    // Its attributes go to the root, the nav.
    expect(platform.hostName('list')).toBe(platform.select({ web: 'nav', native: 'View' }))
    expect(platform.hostProps('list')['aria-label']).toBe('Items')
    expect(platform.hostProps('list').role).toBe(
      platform.select({ web: undefined, native: 'navigation' })
    )
    expect(platform.hostProps('a')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-current': 'page' },
        native: { role: 'button', 'aria-selected': true },
      })
    )
    expect(platform.hostProps('b')['aria-current']).toBeUndefined()
    // No arrow keys walk a navigation: the tab key does.
    platform.focus('a')
    platform.key('a', 'ArrowRight')
    expect(focused()).toBe(onWeb('a'))
  })

  it('counts a child that is not a tab among the places', () => {
    renderThemed(
      <Tabs aria-label="Items" defaultValue={2}>
        {'Before'}
        <Tab label="One" data-testid="one" />
        <Tab label="Two" data-testid="two" />
      </Tabs>
    )
    expect(String(platform.hostProps('two')['aria-selected'])).toBe('true')
  })

  it('re-places the indicator through action.updateIndicator, where the tabs now sit', () => {
    const action = createRef<TabsActions>()
    renderThemed(row({ defaultValue: 'b', action }))
    layOut([50, 60, 70])
    // The selected tab moved and grew with no resize told (a font loaded): the web reads it again
    // when asked; a phone tells each change of a layout itself.
    platform.select({
      web: () => {
        const tab = screen.getByTestId('b root')
        Object.defineProperty(tab, 'offsetLeft', { configurable: true, value: 56 })
        Object.defineProperty(tab, 'offsetWidth', { configurable: true, value: 64 })
        const label = screen.getByTestId('b')
        Object.defineProperty(label, 'offsetWidth', { configurable: true, value: 64 })
      },
      native: () => {
        platform.layout('b root', { x: 56, width: 64, height: 40 })
        platform.layout('b', { width: 64, height: 40 })
      },
    })()
    act(() => action.current?.updateIndicator())
    expect(stretch()).toEqual({ start: 56, length: 64 })
  })

  it('takes its defaults from the theme', () => {
    const themes = defineThemes(
      { dark: darkTheme },
      { Tabs: { defaultProps: { variant: 'boxed', color: 'secondary' } as const } }
    )
    renderThemed(row({ defaultValue: 'a' }), themes.dark)
    expect(platform.painted('list')).toMatchObject({ gap: 4 })
    expect(platform.painted('a root')).toMatchObject({
      borderTopColor: platform.select({ web: expect.any(String), native: expect.any(String) }),
    })
  })
})

describe('a scrolling row', () => {
  const scrolling = (props: Partial<TabsProps> = {}) =>
    row({ overflowBehavior: 'scroll', defaultValue: 'a', ...props })

  it('puts its list in a scroll view, its scrollbar hidden unless asked for', () => {
    const { unmount } = renderThemed(scrolling())
    expect(platform.painted('list')).toMatchObject({ flexGrow: 1 })
    platform.select({
      web: () => {
        const scroller = screen.getByTestId('list').parentElement!
        expect(getComputedStyle(scroller).overflowX).toBe('auto')
      },
      native: () => {
        const props = hostsOf('ScrollView').at(-1)!
        expect(props).toMatchObject({ horizontal: true, showsHorizontalScrollIndicator: false })
      },
    })()
    unmount()
    renderThemed(scrolling({ hasVisibleScrollbar: true, orientation: 'vertical' }))
    platform.select({
      web: () => {
        const scroller = screen.getByTestId('list').parentElement!
        expect(getComputedStyle(scroller).overflowY).toBe('auto')
      },
      native: () => {
        const props = hostsOf('ScrollView').at(-1)!
        expect(props).toMatchObject({ showsVerticalScrollIndicator: true })
        expect(props.horizontal).toBeUndefined()
      },
    })()
  })

  it('brings the selected tab into view, from where the row was scrolled', () => {
    renderThemed(scrolling())
    layOut([80, 80, 80])
    // Nothing scrolls before the view is laid out.
    expect(scrolls).not.toHaveBeenCalled()
    scrollRow({ content: 240, view: 100 })
    expect(scrolls).not.toHaveBeenCalled()
    // At once on the web, as `@gild-ui/react`'s row; sliding on a phone.
    const animated = platform.select({ web: false, native: true })
    platform.press('c')
    expect(lastScroll()).toEqual({ x: 140, animated })
    scrollRow({ x: 140, content: 240, view: 100 })
    platform.press('a')
    expect(lastScroll()).toEqual({ x: 0, animated })
  })

  it('brings the selected tab of a column into view', () => {
    renderThemed(scrolling({ orientation: 'vertical' }))
    layOut([80, 80, 80], true)
    platform.select({
      web: () => {
        screen.getByTestId('list').parentElement!.setAttribute('data-testid', 'scroller')
        platform.scroll('scroller', {
          content: { width: 100, height: 240 },
          view: { width: 100, height: 100 },
        })
      },
      native: () => {
        const props = hostsOf('ScrollView').at(-1)!
        act(() => {
          ;(props.onLayout as (event: unknown) => void)({
            nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 100 } },
          })
          ;(props.onContentSizeChange as (w: number, h: number) => void)(100, 240)
          ;(props.onScroll as (event: unknown) => void)({
            nativeEvent: { contentOffset: { x: 0, y: 30 }, contentSize: {}, layoutMeasurement: {} },
          })
        })
      },
    })()
    platform.press('c')
    expect(lastScroll()).toEqual({
      y: 140,
      animated: platform.select({ web: false, native: true }),
    })
  })

  it('shows a scroll button each way while tabs are out of view that way', () => {
    renderThemed(
      scrolling({
        slotProps: {
          ...slotProps,
          scrollButton: { 'data-testid': 'scroll button' },
        },
        shouldShowScrollButtonsOnMobile: true,
      })
    )
    // No buttons while everything fits.
    expect(has('scroll button')).toBe(false)
    scrollRow({ content: 240, view: 100 })
    const [start, end] = screen.getAllByTestId('scroll button')
    expect(start.getAttribute?.('data-scroll-direction') ?? 'start').toBe('start')
    expect(end).toBeDefined()
    scrollRow({ x: 50, content: 240, view: 100 })
    expect(screen.getAllByTestId('scroll button')).toHaveLength(2)
  })

  it('scrolls a view at a time by its buttons, never before its start', () => {
    function Start(props: { onClick?: () => void; direction: string }) {
      return createElement(TabScrollButton as ComponentType<Record<string, unknown>>, {
        ...props,
        'data-testid': `scroll ${props.direction}`,
      })
    }
    renderThemed(
      scrolling({
        scrollButtons: 'always',
        shouldShowScrollButtonsOnMobile: true,
        slots: { scrollButton: Start as never },
      })
    )
    // Always shown: off at an end.
    const isOff = (testId: string) => {
      const { disabled } = platform.hostProps(testId)
      return disabled === '' || disabled === true
    }
    expect(isOff('scroll start')).toBe(true)
    expect(isOff('scroll end')).toBe(true)
    scrollRow({ x: 30, content: 240, view: 100 })
    expect(isOff('scroll start')).toBe(false)
    expect(isOff('scroll end')).toBe(false)
    platform.press('scroll end')
    expect(lastScroll()).toEqual({ x: 130, animated: true })
    platform.press('scroll start')
    expect(lastScroll()).toEqual({ x: 0, animated: true })
  })

  it('shows no buttons when told never to', () => {
    renderThemed(
      scrolling({
        scrollButtons: 'never',
        slotProps: { ...slotProps, scrollButton: { 'data-testid': 'scroll button' } },
      })
    )
    scrollRow({ content: 240, view: 100 })
    expect(has('scroll button')).toBe(false)
  })
})

describe('a row that lists the tabs that do not fit in a menu', () => {
  const fitting = (props: Partial<TabsProps> = {}) =>
    row({ overflowBehavior: 'menu', overflowLabel: 'More tabs', defaultValue: 'a', ...props })

  it('shows the tabs that fit whole on the web, and the rest in its menu; a phone scrolls', () => {
    const onChange = vi.fn()
    renderThemed(fitting({ onChange }))
    layOut([60, 60, 60])
    platform.layout('list', { width: 100, height: 40 })
    expect(has('a')).toBe(true)
    expect(has('b')).toBe(platform.select({ web: false, native: true }))
    expect(has('overflowButton')).toBe(platform.select({ web: true, native: false }))
    expect(platform.painted('list')).toMatchObject(
      platform.select<Record<string, unknown>>({ web: { overflowX: 'hidden' }, native: {} })
    )
    expect(hostsOf('ScrollView').length > 0).toBe(platform.select({ web: false, native: true }))
    platform.select({
      web: () => {
        expect(platform.hostProps('overflowButton')['aria-label']).toBe('More tabs')
        platform.press('overflowButton')
        platform.press('row b')
        expect(onChange).toHaveBeenCalledWith('b')
      },
      native: () => {},
    })()
  })

  it('fits the row again through action.updateOverflow; a phone, which scrolls, has nothing to fit', () => {
    const action = createRef<TabsActions>()
    renderThemed(fitting({ action }))
    layOut([60, 60, 60])
    platform.layout('list', { width: 100, height: 40 })
    expect(has('b')).toBe(platform.select({ web: false, native: true }))
    // The room grew with no resize told: the web reads it again when asked.
    platform.select({
      web: () => {
        Object.defineProperty(screen.getByTestId('list'), 'offsetWidth', {
          configurable: true,
          value: 200,
        })
      },
      native: () => {},
    })()
    act(() => action.current?.updateOverflow())
    expect([has('b'), has('c'), has('overflowButton')]).toEqual([true, true, false])
  })

  it('fits the tabs of a column, with the gap of the boxed look between them', () => {
    renderThemed(fitting({ orientation: 'vertical', variant: 'boxed' }))
    layOut([40, 40, 40], true)
    platform.layout('list', { width: 100, height: 90 })
    expect(has('c')).toBe(platform.select({ web: false, native: true }))
    expect(has('b')).toBe(true)
  })
})

describe('the menu of the tabs that do not fit', () => {
  const hidden = [
    { value: 'b', disabled: false, label: 'B', closeLabel: 'Close B' },
    { value: 'c', disabled: true, icon: 'C' },
  ]
  const menu = (props: Partial<Parameters<typeof TabsOverflowMenu>[0]> = {}) => (
    <TabsOverflowMenu
      hidden={hidden}
      onSelect={() => {}}
      shouldAnnounceClose={false}
      overflowLabel="More tabs"
      color="primary"
      orientation="horizontal"
      slotProps={{
        overflowButton: { 'data-testid': 'more' },
        overflowClose: { 'data-testid': 'close b' },
      }}
      {...props}
    />
  )

  it('opens by its button, and chooses a tab by its row', () => {
    const onSelect = vi.fn()
    renderThemed(menu({ onSelect }))
    expect(platform.hostProps('more')['aria-label']).toBe('More tabs')
    expect(platform.painted('more')).toMatchObject({ minWidth: 24 })
    platform.press('more')
    expect(platform.textOf('row b')).toBe('B')
    expect(platform.textOf('row c')).toBe('C')
    platform.press('row b')
    expect(onSelect).toHaveBeenCalledWith('b')
  })

  it("closes a closable tab by its row's button, the pointer's even announced", () => {
    const onTabClose = vi.fn()
    const { unmount } = renderThemed(menu({ onTabClose }))
    platform.press('more')
    expect(platform.hostProps('close b')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    platform.press('close b')
    expect(onTabClose).toHaveBeenCalledWith('b')
    unmount()
    renderThemed(menu({ shouldAnnounceClose: true, orientation: 'vertical' }))
    platform.press('more')
    expect(platform.hostProps('close b')['aria-label']).toBeUndefined()
    expect(platform.hostProps('close b')['aria-hidden']).toBe(
      platform.select<unknown>({ web: 'true', native: true })
    )
    expect(platform.painted('more')).toMatchObject({ minHeight: 40 })
    // With no one to tell, a press does nothing.
    platform.press('close b')
  })

  it("ends a closable row's submenu with its Close row with shouldAnnounceClose", () => {
    const onTabClose = vi.fn()
    const onSelect = vi.fn()
    renderThemed(menu({ shouldAnnounceClose: true, onTabClose, onSelect }))
    platform.press('more')
    // The row that cannot close has no submenu.
    expect(platform.hostProps('row c')['aria-haspopup']).toBeUndefined()
    expect(platform.hostProps('row b')['aria-haspopup']).toBe('menu')
    platform.press('row b')
    expect(screen.getAllByTestId('row undefined').map((row) => row.textContent)).toEqual([
      'B',
      'Close B',
    ])
    // Its rows have no value of their own: the web clicks the last, Close.
    platform.select({
      web: () => fireEvent.click(screen.getAllByTestId('row undefined')[1]!),
      native: () => {},
    })()
    expect(onTabClose).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    expect(onSelect).not.toHaveBeenCalled()
  })

  // A tab with a menu of its own: a row's value is the menu's, never a tab's.
  const withMenu = (onRename: () => void) => [
    {
      value: 'd',
      disabled: false,
      label: 'D',
      contextMenuItems: [
        { value: 'rename', label: 'Rename', onClick: onRename },
        { type: 'divider' as const },
        { value: 'b', label: 'Pin' },
      ],
    },
  ]

  it("keeps a tab's own menu as its row's submenu, whose first row chooses the tab", () => {
    const onSelect = vi.fn()
    const onRename = vi.fn()
    renderThemed(menu({ onSelect, hidden: withMenu(onRename) }))
    platform.press('more')
    expect(platform.hostProps('row d')['aria-haspopup']).toBe('menu')
    platform.press('row d')
    platform.press('row rename')
    expect(onRename).toHaveBeenCalledTimes(1)
    platform.press('more')
    platform.press('row d')
    platform.press('row b')
    expect(onSelect).not.toHaveBeenCalled()
    platform.press('more')
    platform.press('row d')
    // The submenu's first row, the tab's own, has no value of its own.
    expect(platform.textOf('row undefined')).toBe('D')
    platform.press('row undefined')
    expect(onSelect).toHaveBeenCalledWith('d')
  })

  it("opens a tab's submenu by Right or Enter on the web, and leaves it by Left or Escape", () => {
    const onRename = vi.fn()
    renderThemed(menu({ hidden: withMenu(onRename) }))
    platform.press('more')
    // The keys are the web's: a phone opens the submenu by a press.
    platform.select({
      web: () => {
        const focused = () => document.activeElement?.getAttribute('data-testid')
        platform.focus('row d')
        platform.keyDown('row d', 'ArrowRight')
        expect(focused()).toBe('row undefined')
        platform.keyDown('row undefined', 'ArrowLeft')
        expect(focused()).toBe('row d')
        platform.keyDown('row d', 'Enter')
        platform.keyDown('row undefined', 'Escape')
        expect(focused()).toBe('row d')
        platform.keyDown('row d', 'Enter')
        platform.keyDown('row undefined', 'ArrowDown')
        expect(focused()).toBe('row rename')
        platform.keyDown('row rename', 'Enter')
        expect(onRename).toHaveBeenCalledTimes(1)
      },
      native: () => {},
    })()
  })

  it('closes a closable row by Delete on the web, and leaves the key on any other', () => {
    const onTabClose = vi.fn()
    renderThemed(menu({ onTabClose }))
    platform.press('more')
    platform.key('row c', 'Delete')
    expect(onTabClose).not.toHaveBeenCalled()
    platform.key('row b', 'Delete')
    expect(onTabClose).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
  })
})
