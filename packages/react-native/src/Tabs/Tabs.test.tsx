import { useContext, useState, type ReactNode } from 'react'
import { I18nManager, Linking } from 'react-native'
import { act, render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { resetForTests } from '@umber-style/react-native/testing'
import { rtl } from '@umber-style/rtl'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Direction } from '../Direction'
import { PortalHost } from '../Portal'
import { configure } from '../engine'
import { configureWithAnimation } from '../testing/animation'
import {
  call,
  forgetHosts,
  hostProps,
  hostsOf,
  painted,
  pressArea,
} from '#root/vitest.react-native'
import {
  Tab,
  TabContext,
  TabList,
  TabPanel,
  TabScrollButton,
  Tabs,
  type TabScrollButtonProps,
  type TabsActions,
  type TabsProps,
} from '.'
import { useTabsContext } from '@gild-ui/react-core/Tabs/TabsContext'
import { TabLayoutContext } from './TabLayoutContext'

const renderThemed = (ui: ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)
const { palette, text, background, border } = darkTheme
// A length of the theme as a phone draws it: in points, a `rem` 16 of them.
const pt = (length: string | number) =>
  Number.parseFloat(String(length)) * (String(length).endsWith('rem') ? 16 : 1)
const sheet = StyleSheet.create({ own: { opacity: 0.5 } })

const layout = (x: number, y: number, width: number, height: number) => ({
  nativeEvent: { layout: { x, y, width, height } },
})
/** Lays a tab out where the platform would, by the `testID` of its root. */
const layOut = (testID: string, x: number, width: number, y = 0, height = 40) =>
  act(() => call(testID, 'onLayout', layout(x, y, width, height)))
/** How long the list is laid out, along the row (or down a column). */
const ROOM = 300
/** Lays the list out `ROOM` long, as the platform does with its tabs. */
const layOutList = (isVertical = false) =>
  act(() => call('list', 'onLayout', layout(0, 0, isVertical ? 200 : ROOM, isVertical ? ROOM : 40)))
/**
 * The stretch of the list the indicator covers: its box is as long as the list, scaled about its
 * middle and shifted.
 */
const stretch = () => {
  const [shift, scale] = (painted('indicator').transform as Record<string, number>[]).map(
    (step) => Object.values(step)[0]
  )
  return { start: ROOM / 2 + shift - (ROOM * scale) / 2, length: ROOM * scale }
}

const tab = (value: string, props: Record<string, unknown> = {}) => (
  <Tab
    key={value}
    value={value}
    label={value.toUpperCase()}
    data-testid={value}
    slotProps={{ root: { 'data-testid': `${value}-box` } }}
    {...props}
  />
)

const row = (props: Partial<TabsProps> = {}, tabs = [tab('a'), tab('b'), tab('c')]) => (
  <Tabs
    aria-label="Sections"
    data-testid="list"
    slotProps={{ root: { 'data-testid': 'root' }, indicator: { 'data-testid': 'indicator' } }}
    {...props}
  >
    {tabs}
  </Tabs>
)

describe('Tabs', () => {
  beforeEach(() => {
    // Without the motion driver the binding says once that the moves are dropped.
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => vi.restoreAllMocks())

  it('is a tablist of tabs, the selected one marked, a press choosing another', () => {
    const onChange = vi.fn()
    renderThemed(row({ defaultValue: 'a', onChange }))
    expect(hostProps('list')).toMatchObject({
      role: 'tablist',
      'aria-orientation': 'horizontal',
      'aria-label': 'Sections',
    })
    expect(hostProps('a')).toMatchObject({ role: 'tab', 'aria-selected': true })
    expect(hostProps('b')['aria-selected']).toBe(false)
    expect(hostProps('a').id).toMatch(/-tab-a$/)
    act(() => call('b', 'onPress', {}))
    expect(onChange).toHaveBeenCalledWith('b')
    expect(hostProps('b')['aria-selected']).toBe(true)
  })

  it('stays where the app holds it when controlled', () => {
    const onChange = vi.fn()
    renderThemed(row({ value: 'a', onChange }))
    act(() => call('c', 'onPress', {}))
    expect(onChange).toHaveBeenCalledWith('c')
    expect(hostProps('a')['aria-selected']).toBe(true)
  })

  it('takes a position for a tab without a value, and skips what is not a tab', () => {
    renderThemed(
      <Tabs defaultValue={1}>
        <Tab label="Zero" data-testid="zero" />
        {null}
        <Tab label="One" data-testid="one" />
      </Tabs>
    )
    // Children.toArray drops what renders nothing: `One` is the second tab.
    expect(hostProps('one')['aria-selected']).toBe(true)
    act(() => call('zero', 'onPress', {}))
    expect(hostProps('zero')['aria-selected']).toBe(true)
  })

  it('counts a child that is not a tab among the positions, and draws it as it is', () => {
    renderThemed(
      <Tabs defaultValue={1}>
        {'Note'}
        <Tab label="One" data-testid="one" />
      </Tabs>
    )
    expect(hostProps('one')['aria-selected']).toBe(true)
    expect(document.body.textContent).toContain('Note')
  })

  it('names the panel of a tab only when its tabs are a TabList', () => {
    const panels: (string | undefined)[] = []
    const Probe = () => {
      panels.push(useTabsContext().getPanelId('a'))
      return null
    }
    renderThemed(
      <>
        <Tabs>
          <Probe />
        </Tabs>
        <TabContext>
          <TabList>
            <Probe />
          </TabList>
        </TabContext>
      </>
    )
    expect(panels[0]).toBeUndefined()
    expect(panels.at(-1)).toMatch(/-panel-a$/)
  })

  it('hears of no layout outside a Tabs', () => {
    const Probe = () => {
      useContext(TabLayoutContext)('a', { x: 0, y: 0, width: 0, height: 0 })
      return null
    }
    expect(() => renderThemed(<Probe />)).not.toThrow()
  })

  it('places the indicator under the selected tab once laid out, and moves it', () => {
    renderThemed(row({ defaultValue: 'b' }))
    expect(() => hostProps('indicator')).toThrow()
    layOut('a-box', 0, 80)
    layOut('b-box', 80, 120)
    // The box is the list's: nothing is drawn before the list is laid out.
    expect(() => hostProps('indicator')).toThrow()
    layOutList()
    expect(painted('indicator')).toMatchObject({
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: pt(darkTheme.borderWidths.base),
      backgroundColor: palette.primary.main,
      transform: [{ translateX: -10 }, { scaleX: 0.4 }],
    })
    // Where left: 80 and width: 120 put it.
    expect(stretch()).toEqual({ start: 80, length: 120 })
    expect(hostProps('indicator')['aria-hidden']).toBe(true)
    act(() => call('a', 'onPress', {}))
    expect(stretch()).toEqual({ start: 0, length: 80 })
  })

  it('spans the selected tab itself, not the buttons beside it in its box, once the tab is laid out', () => {
    // Until the tab tells where it sits in its box, the line spans the box (the cases above).
    renderThemed(
      row({ defaultValue: 'b', onTabClose: () => {} }, [
        tab('a'),
        tab('b', { closeLabel: 'Close b', contextMenuItems: [{ label: 'Rename' }] }),
      ])
    )
    layOut('a-box', 0, 80)
    layOutList()
    // A tab laid out before its box tells nothing yet.
    layOut('b', 1, 100, 1, 38)
    expect(() => hostProps('indicator')).toThrow()
    layOut('b-box', 80, 160)
    expect(stretch()).toEqual({ start: 81, length: 100 })
    // A new place of the box keeps the tab's place in it.
    layOut('b-box', 90, 160)
    expect(stretch()).toEqual({ start: 91, length: 100 })
  })

  it('keeps its move as it is right to left: the tab is told from the left, and the box is the same from either side', () => {
    // Neither the `rtl()` plugin under a Direction, which flips a translation, nor the platform, which
    // never mirrors a transform, turns the move.
    resetForTests()
    configure({ serverTheme: darkTheme, plugins: [rtl()] })
    vi.spyOn(I18nManager, 'getConstants').mockReturnValue({
      isRTL: true,
      doLeftAndRightSwapInRTL: true,
    })
    renderThemed(<Direction dir="rtl">{row({ defaultValue: 'b' })}</Direction>)
    layOut('a-box', 0, 80)
    layOut('b-box', 80, 120)
    layOutList()
    expect(painted('indicator')).toMatchObject({ left: 0, right: 0 })
    expect(stretch()).toEqual({ start: 80, length: 120 })
  })

  it('places the indicator beside the selected tab of a column', () => {
    renderThemed(row({ defaultValue: 'a', orientation: 'vertical' }))
    layOut('a-box', 0, 200, 40, 48)
    layOutList(true)
    expect(hostProps('list')['aria-orientation']).toBe('vertical')
    expect(painted('indicator')).toMatchObject({ end: 0, top: 0, bottom: 0 })
    // Where top: 40 and height: 48 put it.
    expect(stretch()).toEqual({ start: 40, length: 48 })
    expect(painted('root')).toMatchObject({
      flexDirection: 'column',
      borderEndColor: border.light,
    })
  })

  it('draws the indicator in the selected tab color, and none in the other looks', () => {
    renderThemed(row({ defaultValue: 'a' }, [tab('a', { color: 'error' }), tab('b')]))
    layOut('a-box', 0, 80)
    layOutList()
    expect(painted('indicator').backgroundColor).toBe(palette.error.main)
  })

  it('draws the divider along the foot of the row, and the looks of each variant', () => {
    const { unmount } = renderThemed(row({ defaultValue: 'a' }))
    expect(painted('root')).toMatchObject({
      flexDirection: 'row',
      borderBottomWidth: pt(darkTheme.borderWidths.thin),
      borderBottomColor: border.light,
    })
    unmount()
    renderThemed(
      <>
        {row(
          { defaultValue: 'a', variant: 'tonal', slotProps: { root: { 'data-testid': 'tonal' } } },
          [tab('a'), tab('b')]
        )}
        {row(
          { defaultValue: 'x', variant: 'boxed', slotProps: { root: { 'data-testid': 'boxed' } } },
          [tab('x'), tab('y')]
        )}
        {row(
          {
            defaultValue: 'p',
            variant: 'enclosed',
            slotProps: { root: { 'data-testid': 'enclosed' } },
          },
          [tab('p'), tab('q')]
        )}
      </>
    )
    expect(painted('tonal')).toMatchObject({
      borderRadius: 999,
      backgroundColor: background.secondary,
    })
    expect(painted('tonal')).not.toHaveProperty('borderBottomWidth')
    expect(painted('a-box')).toMatchObject({ borderRadius: 999, borderColor: 'transparent' })
    expect(painted('boxed')).not.toHaveProperty('borderBottomWidth')
    expect(painted('x-box')).toMatchObject({
      backgroundColor: background.paper,
      borderRadius: pt(darkTheme.radii.sm),
    })
    expect(painted('x-box').borderColor).not.toBe('transparent')
    expect(painted('y-box').borderColor).toBe('transparent')
    expect(painted('enclosed').borderBottomColor).toBe(palette.primary.main)
    expect(painted('p-box').borderColor).toBe(palette.primary.main)
    expect(() => hostProps('indicator')).toThrow()
  })

  it('takes the theme defaults of Tabs and of every Tab', () => {
    const theme = {
      ...darkTheme,
      components: {
        Tabs: {
          defaultProps: {
            variant: 'boxed' as const,
            hasDivider: true,
            selectedBg: 'default' as const,
          },
        },
        Tab: { defaultProps: { color: 'secondary' as const, size: 'lg' as const } },
      },
    }
    render(<ThemeProvider theme={theme}>{row({ defaultValue: 'a' })}</ThemeProvider>)
    expect(painted('root').borderBottomColor).toBe(border.light)
    expect(painted('a-box').backgroundColor).toBe(background.default)
  })

  it('shares the tallest padding of the row with every tab, and lays its own content round it', () => {
    renderThemed(
      row(
        {
          defaultValue: 'a',
          isCentered: true,
          fullWidth: true,
          startContent: 'Start',
          endContent: 'End',
          slotProps: {
            root: { 'data-testid': 'root' },
            startContent: { 'data-testid': 'start' },
            endContent: { 'data-testid': 'end' },
          },
        },
        [tab('a', { size: 'sm' }), tab('b', { size: 'lg' })]
      )
    )
    expect(painted('a').paddingTop).toBe(painted('b').paddingTop)
    expect(painted('a').paddingStart).not.toBe(painted('b').paddingStart)
    expect(painted('list')).toMatchObject({ justifyContent: 'center' })
    expect(painted('a-box')).toMatchObject({ flexGrow: 1, flexBasis: 0 })
    expect(painted('start')).toMatchObject({ paddingEnd: pt(darkTheme.space[2]) })
    expect(painted('end')).toMatchObject({ paddingStart: pt(darkTheme.space[2]) })
  })

  it('lays its own content down a column, and an empty row with its own padding', () => {
    renderThemed(
      <Tabs
        orientation="vertical"
        startContent="Start"
        endContent="End"
        slotProps={{
          startContent: { 'data-testid': 'start' },
          endContent: { 'data-testid': 'end' },
        }}
      />
    )
    expect(painted('start')).toMatchObject({ paddingBottom: pt(darkTheme.space[2]) })
    expect(painted('end')).toMatchObject({ paddingTop: pt(darkTheme.space[2]) })
  })

  it('puts the attributes on the root in a navigation, with buttons and links for tabs', () => {
    const openURL = vi.spyOn(Linking, 'openURL')
    renderThemed(
      row(
        { as: 'nav', id: 'nav', defaultValue: 'a', slotProps: { list: { 'data-testid': 'tabs' } } },
        [tab('a'), tab('b', { href: 'https://example.com/b' })]
      )
    )
    expect(hostProps('list')).toMatchObject({ id: 'nav', 'aria-label': 'Sections' })
    expect(hostProps('tabs').role).toBeUndefined()
    expect(hostProps('a')).toMatchObject({ role: 'button', 'aria-selected': true })
    expect(hostProps('b').role).toBe('link')
    act(() => call('b', 'onPress', {}))
    expect(openURL).toHaveBeenCalledWith('https://example.com/b')
  })

  it('gives the list its slot overrides and the root its style', () => {
    renderThemed(row({ style: sheet.own, className: 'ignored', bg: 'paper', m: 2 }))
    expect(painted('root')).toMatchObject({
      opacity: 0.5,
      backgroundColor: background.paper,
      margin: pt(darkTheme.space[2]),
    })
  })

  it('has an action whose measures are the platform layouts', () => {
    const action = { current: null as TabsActions | null }
    renderThemed(row({ action }))
    expect(() => {
      action.current?.updateIndicator()
      action.current?.updateOverflow()
    }).not.toThrow()
  })

  describe('in a row that scrolls', () => {
    const scroller = () => hostsOf('ScrollView').at(-1)!
    const mountScroller = (scrollTo = vi.fn()) => {
      act(() => call(scroller(), 'ref', { scrollTo }))
      return scrollTo
    }
    const sizeUp = (view: number, content: number, isVertical = false) =>
      act(() => {
        call(scroller(), 'onLayout', layout(0, 0, isVertical ? 300 : view, isVertical ? view : 40))
        call(
          scroller(),
          'onContentSizeChange',
          isVertical ? 300 : content,
          isVertical ? content : 40
        )
      })

    it('scrolls the selected tab into view once laid out, and no further', () => {
      renderThemed(row({ defaultValue: 'c', overflowBehavior: 'scroll' }))
      expect(scroller()).toMatchObject({
        horizontal: true,
        showsHorizontalScrollIndicator: false,
      })
      const scrollTo = mountScroller()
      layOut('c-box', 300, 100)
      expect(scrollTo).not.toHaveBeenCalled()
      sizeUp(200, 400)
      expect(scrollTo).toHaveBeenCalledWith({ x: 200, animated: true })
      act(() => call(scroller(), 'onScroll', { nativeEvent: { contentOffset: { x: 200, y: 0 } } }))
      act(() => call('a', 'onPress', {}))
      layOut('a-box', 0, 100)
      expect(scrollTo).toHaveBeenLastCalledWith({ x: 0, animated: true })
      scrollTo.mockClear()
      act(() => call(scroller(), 'onScroll', { nativeEvent: { contentOffset: { x: 0, y: 0 } } }))
      act(() => call('b', 'onPress', {}))
      layOut('b-box', 100, 100)
      expect(scrollTo).not.toHaveBeenCalled()
    })

    it('scrolls a column down, and a row that lists the rest in a menu on the web', () => {
      renderThemed(
        row({
          defaultValue: 'b',
          overflowBehavior: 'menu',
          orientation: 'vertical',
          hasVisibleScrollbar: true,
          overflowLabel: 'More tabs',
        })
      )
      expect(scroller()).toMatchObject({ horizontal: false, showsVerticalScrollIndicator: true })
      const scrollTo = mountScroller()
      act(() => call(scroller(), 'onScroll', { nativeEvent: { contentOffset: { x: 0, y: 10 } } }))
      sizeUp(100, 300, true)
      layOut('b-box', 0, 300, 150, 50)
      expect(scrollTo).toHaveBeenCalledWith({ y: 100, animated: true })
      // The menu's button has no phone form: no scroll buttons either.
      expect(hostsOf('Pressable').some((props) => props['aria-hidden'] === true)).toBe(false)
    })

    it('shows no scroll buttons on a phone unless asked to', () => {
      renderThemed(row({ overflowBehavior: 'scroll', scrollButtons: 'always' }))
      sizeUp(100, 300)
      expect(hostsOf('Pressable').filter((props) => props['aria-hidden'] === true)).toHaveLength(0)
    })

    it('shows the scroll buttons that can scroll, each a view further', () => {
      renderThemed(
        row({
          overflowBehavior: 'scroll',
          shouldShowScrollButtonsOnMobile: true,
          slotProps: { scrollButton: { 'data-testid': 'scroll' } },
        })
      )
      // Nothing overflows yet: no buttons.
      expect(() => hostProps('scroll')).toThrow()
      const scrollTo = mountScroller()
      sizeUp(100, 300)
      const [start, end] = hostsOf('Pressable')
        .filter((props) => props.testID === 'scroll')
        .slice(-2)
      expect(painted(start).opacity).toBe(0)
      expect(start.disabled).toBe(true)
      expect(painted(end).opacity).toBe(1)
      act(() => call(end, 'onPress', {}))
      expect(scrollTo).toHaveBeenCalledWith({ x: 100, animated: true })
      act(() => call(scroller(), 'onScroll', { nativeEvent: { contentOffset: { x: 100, y: 0 } } }))
      const [backward] = hostsOf('Pressable')
        .filter((props) => props.testID === 'scroll')
        .slice(-2)
      act(() => call(backward, 'onPress', {}))
      expect(scrollTo).toHaveBeenLastCalledWith({ x: 0, animated: true })
      // A fingertip along the row, and across it round its chevron.
      expect(painted(end).minWidth).toBe(44)
      expect(pressArea(end, 44, pt(darkTheme.icon.sm))).toEqual({ width: 44, height: 44 })
    })

    it('keeps both buttons with `always`, off at an end, and takes a button of the app', () => {
      const Own = ({ direction, disabled }: TabScrollButtonProps) => (
        <TabScrollButton
          direction={direction}
          disabled={disabled}
          data-testid={`own-${direction}`}
        />
      )
      renderThemed(
        row({
          overflowBehavior: 'scroll',
          scrollButtons: 'always',
          shouldShowScrollButtonsOnMobile: true,
          slots: { scrollButton: Own },
        })
      )
      expect(hostProps('own-start').disabled).toBe(true)
      expect(hostProps('own-end').disabled).toBe(true)
      mountScroller()
      sizeUp(100, 300)
      expect(hostProps('own-end').disabled).toBe(false)
    })

    it('does nothing with a scroll button before the scroll view is mounted', () => {
      renderThemed(
        row({
          overflowBehavior: 'scroll',
          scrollButtons: 'always',
          shouldShowScrollButtonsOnMobile: true,
          slotProps: { scrollButton: { 'data-testid': 'scroll' } },
        })
      )
      act(() => call(scroller(), 'ref', null))
      expect(() => act(() => call('scroll', 'onPress', {}))).not.toThrow()
    })
  })

  describe('with the motion driver', () => {
    beforeEach(configureWithAnimation)

    it('eases the indicator to its new place by its transform alone', () => {
      renderThemed(row({ defaultValue: 'a' }))
      layOut('a-box', 0, 80)
      layOutList()
      expect(painted('indicator').transition).toBe('transform 150ms ease')
    })

    it('eases it down a column', () => {
      renderThemed(row({ defaultValue: 'a', orientation: 'vertical' }))
      layOut('a-box', 0, 200, 0, 40)
      layOutList(true)
      expect(painted('indicator').transition).toBe('transform 150ms ease')
    })
  })
})

describe('Tab', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}))
  afterEach(() => vi.restoreAllMocks())

  it('must be inside Tabs', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderThemed(<Tab label="Alone" />)).toThrow('A Tab must be inside Tabs.')
  })

  it('draws a text label in its color, the accent selected, muted disabled', () => {
    const onClick = vi.fn()
    renderThemed(
      row({ defaultValue: 'a' }, [
        tab('a'),
        tab('b', { disabled: true, onClick }),
        tab('c', { isWrapped: true, textColor: 'secondary' }),
      ])
    )
    const [a, b, c] = hostsOf('Text').slice(-3)
    expect(painted(a).color).toBe(palette.primary.main)
    expect(a.numberOfLines).toBe(1)
    expect(painted(b).color).toBe(text.disabled)
    expect(painted(c).color).toBe(text.secondary)
    expect(c.numberOfLines).toBe(2)
    expect(hostProps('b')).toMatchObject({ disabled: true, 'aria-disabled': true })
    act(() => call('b', 'onPress', {}))
    expect(onClick).not.toHaveBeenCalled()
    expect(hostProps('b')['aria-selected']).toBe(false)
  })

  it('calls onClick before it selects, and selects on focus when asked to', () => {
    const onClick = vi.fn()
    renderThemed(
      row({ shouldSelectOnFocus: true }, [
        tab('a', { onClick }),
        tab('b'),
        tab('c', { disabled: true }),
      ])
    )
    act(() => call('a', 'onPress', { type: 'press' }))
    expect(onClick).toHaveBeenCalledWith({ type: 'press' })
    act(() => call('b', 'onFocus'))
    expect(hostProps('b')['aria-selected']).toBe(true)
    act(() => call('b', 'onFocus'))
    act(() => call('c', 'onFocus'))
    expect(hostProps('c')['aria-selected']).toBe(false)
  })

  it('does not select on focus by default', () => {
    renderThemed(row({ defaultValue: 'a' }))
    act(() => call('b', 'onFocus'))
    expect(hostProps('b')['aria-selected']).toBe(false)
  })

  it('places its icon on a side of the label, and draws a label that is not text as it is', () => {
    const icon = <span data-testid="icon" />
    renderThemed(
      row({}, [
        tab('a', { icon, slotProps: { icon: { 'data-testid': 'a-icon' } } }),
        tab('b', { icon, iconPosition: 'end', slotProps: { icon: { 'data-testid': 'b-icon' } } }),
        tab('c', { icon, iconPosition: 'bottom', label: <span data-testid="own" /> }),
        tab('d', { icon, iconPosition: 'start' }),
      ])
    )
    expect(painted('a')).toMatchObject({ flexDirection: 'column', justifyContent: 'flex-end' })
    expect(painted('b')).toMatchObject({ flexDirection: 'row' })
    expect(painted('c')).toMatchObject({ flexDirection: 'column', justifyContent: 'flex-start' })
    expect(painted('d')).toMatchObject({ flexDirection: 'row' })
    expect(hostProps('a-icon')['aria-hidden']).toBe(true)
    const label = document.querySelector('[data-testid="a"]')!
    expect(label.firstElementChild?.getAttribute('data-testid')).toBe('a-icon')
    const after = document.querySelector('[data-testid="b"]')!
    expect(after.lastElementChild?.getAttribute('data-testid')).toBe('b-icon')
    expect(document.querySelector('[data-testid="own"]')).not.toBeNull()
  })

  it('tints while a finger holds it, unless disabled', () => {
    renderThemed(row({}, [tab('a'), tab('b', { disabled: true })]))
    expect(painted('a')).toMatchObject({ gap: pt(darkTheme.space[1]) })
  })

  it('takes its own ground, corners and look, and the row tints a selected tonal tab', () => {
    renderThemed(
      <>
        {row({ defaultValue: 'a' }, [
          tab('a', { selectedBg: 'paper' }),
          tab('b', { bg: 'secondary', borderRadius: 'lg' }),
        ])}
        {row({ defaultValue: 'x', variant: 'tonal' }, [tab('x'), tab('y')])}
      </>
    )
    expect(painted('a-box').backgroundColor).toBe(background.paper)
    expect(painted('b-box')).toMatchObject({
      backgroundColor: background.secondary,
      borderRadius: pt(darkTheme.radii.lg),
    })
    expect(painted('x-box').backgroundColor).not.toBe('transparent')
    expect(painted('y-box').backgroundColor).toBe('transparent')
  })

  it('opens its menu by a long press of the tab or a press of its button, named on the selected tab, over the screens', () => {
    const rename = vi.fn()
    const actions = {
      contextMenuItems: [
        { value: 'rename', label: 'Rename', onClick: rename },
        { value: 'delete', label: 'Delete' },
      ],
      contextMenuLabel: 'A actions',
    }
    render(
      <ThemeProvider theme={darkTheme}>
        <PortalHost>
          {row({ defaultValue: 'a' }, [
            tab('a', { ...actions, slotProps: { contextMenuButton: { 'data-testid': 'menu-a' } } }),
            tab('b', { ...actions, slotProps: { contextMenuButton: { 'data-testid': 'menu-b' } } }),
            tab('c'),
          ])}
        </PortalHost>
      </ThemeProvider>
    )
    const rows = () => hostsOf('Pressable').filter((props) => props.role === 'menuitem')
    expect(hostProps('menu-a')).toMatchObject({
      role: 'button',
      'aria-label': 'A actions',
      disabled: false,
    })
    expect(painted('menu-a').opacity).toBe(1)
    expect(hostProps('menu-b')).toMatchObject({ 'aria-hidden': true, disabled: true })
    expect(painted('menu-b').opacity).toBe(0)
    expect(typeof hostProps('c').onLongPress).toBe('undefined')
    expect(rows()).toHaveLength(0)
    act(() => call('a', 'onLongPress', { nativeEvent: { pageX: 40, pageY: 120 } }))
    expect(hostsOf('Text').some((props) => props.children === 'Rename')).toBe(true)
    act(() => call(rows()[0], 'onPress', {}))
    expect(rename).toHaveBeenCalledOnce()
    // Chosen, the menu closes.
    expect(document.body.textContent).not.toContain('Rename')
    const button = hostProps('menu-a')
    forgetHosts()
    act(() => call(button, 'onPress', { nativeEvent: { pageX: 60, pageY: 30 } }))
    expect(rows()).toHaveLength(2)
  })

  it('has a named close button on the selected tab, which asks the row to close it', () => {
    const onTabClose = vi.fn()
    renderThemed(
      row({ defaultValue: 'a', onTabClose, textColor: 'secondary' }, [
        tab('a', { closeLabel: 'Close A', slotProps: { close: { 'data-testid': 'close-a' } } }),
        tab('b', { closeLabel: 'Close B', slotProps: { close: { 'data-testid': 'close-b' } } }),
      ])
    )
    expect(hostProps('close-a')).toMatchObject({
      role: 'button',
      'aria-label': 'Close A',
      disabled: false,
    })
    expect(painted('close-a').opacity).toBe(1)
    expect(hostProps('close-b')).toMatchObject({ 'aria-hidden': true, disabled: true })
    expect(painted('close-b').opacity).toBe(0)
    act(() => call('close-a', 'onPress', {}))
    expect(onTabClose).toHaveBeenCalledWith('a')
  })

  // A 16 point icon beside a tab is pressed over a fingertip: a box 44 points wide round it, which
  // draws nothing until pressed, so the two buttons never take each other's presses; and 44 tall.
  it('gives the close button and the menu button a fingertip to press, their icons as drawn', () => {
    renderThemed(
      row({ defaultValue: 'a' }, [
        tab('a', {
          closeLabel: 'Close A',
          contextMenuItems: [{ label: 'Rename' }],
          contextMenuLabel: 'A actions',
          slotProps: {
            close: { 'data-testid': 'close' },
            contextMenuButton: { 'data-testid': 'menu' },
          },
        }),
      ])
    )
    for (const id of ['close', 'menu']) {
      expect(painted(id)).toMatchObject({ width: 44, height: pt(darkTheme.icon.sm) })
      expect(pressArea(id, 44, pt(darkTheme.icon.sm))).toEqual({ width: 44, height: 44 })
    }
  })

  it("puts a Close row in a closable tab's long-press menu with shouldAnnounceClose, its button as it was", () => {
    const onTabClose = vi.fn()
    render(
      <ThemeProvider theme={darkTheme}>
        <PortalHost>
          {row({ defaultValue: 'a', onTabClose, shouldAnnounceClose: true }, [
            tab('a', { closeLabel: 'Close A', slotProps: { close: { 'data-testid': 'close-a' } } }),
            tab('b'),
          ])}
        </PortalHost>
      </ThemeProvider>
    )
    const rows = () => hostsOf('Pressable').filter((props) => props.role === 'menuitem')
    expect(hostProps('close-a')).toMatchObject({ role: 'button', 'aria-label': 'Close A' })
    // No button opens a menu of the Close row alone: the close button is beside the tab.
    expect(
      hostsOf('Pressable').filter(
        (props) => props['aria-label'] === undefined && props.role === 'button'
      )
    ).toHaveLength(0)
    expect(typeof hostProps('b').onLongPress).toBe('undefined')
    act(() => call('a', 'onLongPress', { nativeEvent: { pageX: 40, pageY: 120 } }))
    expect(rows()).toHaveLength(1)
    expect(hostsOf('Text').some((props) => props.children === 'Close A')).toBe(true)
    act(() => call(rows()[0], 'onPress', {}))
    expect(onTabClose).toHaveBeenCalledWith('a')
  })

  it('closes nothing without a listener', () => {
    renderThemed(
      row({ defaultValue: 'a' }, [
        tab('a', { closeLabel: 'Close', slotProps: { close: { 'data-testid': 'close' } } }),
      ])
    )
    expect(() => act(() => call('close', 'onPress', {}))).not.toThrow()
  })

  it('gives its box its style', () => {
    renderThemed(row({}, [tab('a', { style: sheet.own, className: 'ignored' })]))
    expect(painted('a-box').opacity).toBe(0.5)
  })
})

describe('TabContext, TabList and TabPanel', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}))
  afterEach(() => vi.restoreAllMocks())

  const Linked = ({ onChange }: { onChange?: (value: string | number) => void }) => (
    <TabContext defaultValue="a">
      <TabList onChange={onChange}>
        {tab('a')}
        {tab('b')}
      </TabList>
      <TabPanel value="a" data-testid="panel-a">
        <span data-testid="content-a" />
      </TabPanel>
      <TabPanel value="b" data-testid="panel-b" shouldKeepMounted bg="paper" style={sheet.own}>
        <span data-testid="content-b" />
      </TabPanel>
    </TabContext>
  )

  it('links each panel to its tab, and shows only the selected one', () => {
    const onChange = vi.fn()
    renderThemed(<Linked onChange={onChange} />)
    expect(hostProps('panel-a')['aria-labelledby']).toBe(hostProps('a').id)
    expect(hostProps('panel-a').id).toMatch(/-panel-a$/)
    expect(painted('panel-a')).not.toHaveProperty('display')
    expect(painted('panel-b')).toMatchObject({
      display: 'none',
      backgroundColor: background.paper,
      opacity: 0.5,
    })
    // Kept mounted while hidden.
    expect(document.querySelector('[data-testid="content-b"]')).not.toBeNull()
    act(() => call('b', 'onPress', {}))
    expect(onChange).toHaveBeenCalledWith('b')
    expect(painted('panel-a').display).toBe('none')
    expect(document.querySelector('[data-testid="content-a"]')).toBeNull()
  })

  it('takes the theme default of keeping a panel mounted', () => {
    const theme = {
      ...darkTheme,
      components: { TabPanel: { defaultProps: { shouldKeepMounted: true } } },
    }
    render(
      <ThemeProvider theme={theme}>
        <TabContext defaultValue="b">
          <TabPanel value="a">
            <span data-testid="kept" />
          </TabPanel>
        </TabContext>
      </ThemeProvider>
    )
    expect(document.querySelector('[data-testid="kept"]')).not.toBeNull()
  })

  it('chooses through the context without a listener of its own', () => {
    renderThemed(<Linked />)
    act(() => call('b', 'onPress', {}))
    expect(hostProps('b')['aria-selected']).toBe(true)
  })

  it('must be inside a TabContext', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderThemed(<TabPanel value="a" />)).toThrow(
      'A TabPanel must be inside a TabContext.'
    )
    expect(() => renderThemed(<TabList />)).toThrow('A TabList must be inside a TabContext.')
  })

  it('is controlled by the app through the context', () => {
    const App = () => {
      const [value, setValue] = useState<string | number | null>('a')
      return (
        <TabContext value={value} onChange={setValue}>
          <TabList>{[tab('a'), tab('b')]}</TabList>
        </TabContext>
      )
    }
    renderThemed(<App />)
    act(() => call('b', 'onPress', {}))
    expect(hostProps('b')['aria-selected']).toBe(true)
  })
})

describe('TabScrollButton', () => {
  it('is a chevron pointing its way, hidden from the screen reader, alone or in a row', () => {
    const onClick = vi.fn()
    renderThemed(
      <>
        <TabScrollButton direction="end" onClick={onClick} data-testid="end" style={sheet.own} />
        <TabScrollButton direction="start" orientation="vertical" disabled data-testid="up" />
        <TabScrollButton direction="start" isHidden data-testid="hidden">
          <span data-testid="own" />
        </TabScrollButton>
      </>
    )
    expect(hostProps('end')).toMatchObject({ 'aria-hidden': true, disabled: false })
    // A fingertip along its row, and across it round its chevron; a column's the other way round.
    expect(painted('end')).toMatchObject({ minWidth: 44, opacity: 0.5 })
    expect(pressArea('end', 44, pt(darkTheme.icon.sm))).toEqual({ width: 44, height: 44 })
    act(() => call('end', 'onPress', {}))
    expect(onClick).toHaveBeenCalledOnce()
    expect(painted('up')).toMatchObject({ minHeight: 44 })
    expect(pressArea('up', pt(darkTheme.icon.sm), 44)).toEqual({ width: 44, height: 44 })
    expect(hostProps('up').disabled).toBe(true)
    expect(hostProps('hidden').disabled).toBe(true)
    expect(painted('hidden').opacity).toBe(0)
    expect(document.querySelector('[data-testid="own"]')).not.toBeNull()
  })

  it("turns a row's chevron right to left, and leaves a column's", () => {
    resetForTests()
    configure({ plugins: [rtl()] })
    const turned = () => hostsOf('View').filter((view) => painted(view).transform === 'scaleX(-1)')
    const buttons = (direction: 'ltr' | 'rtl') => (
      <ThemeProvider theme={darkTheme}>
        <Direction dir={direction}>
          <TabScrollButton direction="end" data-testid="row" />
          <TabScrollButton direction="end" orientation="vertical" data-testid="column" />
        </Direction>
      </ThemeProvider>
    )
    const { unmount } = render(buttons('rtl'))
    // The row's chevron, and not the column's.
    expect(turned()).toHaveLength(1)
    unmount()
    forgetHosts()
    render(buttons('ltr'))
    expect(turned()).toHaveLength(0)
  })

  it('takes the row orientation and text color, and the theme default', () => {
    const theme = {
      ...darkTheme,
      components: { TabScrollButton: { defaultProps: { textColor: 'secondary' as const } } },
    }
    render(
      <ThemeProvider theme={theme}>
        <Tabs orientation="vertical">
          <TabScrollButton direction="end" data-testid="in-row" />
        </Tabs>
        <TabScrollButton direction="end" data-testid="alone" />
      </ThemeProvider>
    )
    expect(painted('in-row')).toMatchObject({ minHeight: 44 })
    expect(painted('alone')).toMatchObject({ minWidth: 44 })
  })
})
