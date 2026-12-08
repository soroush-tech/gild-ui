import { act, render } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-native/testing'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { Dimensions } from 'react-native'
import { StyleSheet } from '..'
import { configure, rtl } from '../engine'
import { Direction } from '../Direction'
import { ThemeProvider } from '../ThemeProvider'
import { call, hostProps, hostsOf, painted } from '../../vitest.react-native'
import { FabMenu, FabMenuItem } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const { primary, secondary, error } = darkTheme.palette
const space = (key: 1 | 2) => Number.parseFloat(String(darkTheme.space[key]))

const actions = [
  <FabMenuItem key="copy" data-testid="copy">
    Copy
  </FabMenuItem>,
  <FabMenuItem key="share" data-testid="share">
    Share
  </FabMenuItem>,
]

// The list: the view around the actions, which records its layout.
const list = () => hostsOf('View').findLast((props) => 'onLayout' in props) ?? {}

// The trigger as the platform measures it in a window of 400 by 800 (the stand-in's).
const placeTrigger = (x: number, y = 700, side = 40) => {
  const ref = hostProps('menu').ref as { current: unknown } | ((node: unknown) => void)
  const node = {
    measureInWindow: (callback: (...box: number[]) => void) => callback(x, y, side, side),
  }
  if (typeof ref === 'function') ref(node)
  else ref.current = node
}

describe('FabMenu', () => {
  describe('the trigger', () => {
    it('is a circular fab named by its aria-label, closed, with an add icon', () => {
      renderThemed(
        <FabMenu aria-label="Actions" data-testid="menu">
          {actions}
        </FabMenu>
      )
      expect(hostProps('menu')).toMatchObject({
        role: 'button',
        'aria-label': 'Actions',
        'aria-expanded': false,
      })
      expect(painted('menu')).toMatchObject({ backgroundColor: primary.main, width: 40 })
    })

    it('opens on a press and closes on another, telling its owner', () => {
      const onOpen = vi.fn()
      const onClose = vi.fn()
      renderThemed(
        <FabMenu data-testid="menu" onOpen={onOpen} onClose={onClose}>
          {actions}
        </FabMenu>
      )
      act(() => call('menu', 'onPress', {}))
      expect(hostProps('menu')['aria-expanded']).toBe(true)
      expect(onOpen).toHaveBeenCalledOnce()
      act(() => call('menu', 'onPress', {}))
      expect(hostProps('menu')['aria-expanded']).toBe(false)
      expect(onClose).toHaveBeenCalledOnce()
    })

    it('turns its icon to a close one while open, and takes icons of its own', () => {
      renderThemed(
        <FabMenu
          data-testid="menu"
          icon={<span data-testid="add" />}
          closeIcon={<span data-testid="close" />}
        >
          {actions}
        </FabMenu>
      )
      expect(document.querySelector('[data-testid="add"]')).not.toBeNull()
      act(() => call('menu', 'onPress', {}))
      expect(document.querySelector('[data-testid="close"]')).not.toBeNull()
      expect(document.querySelector('[data-testid="add"]')).toBeNull()
    })

    it('is extended and named by its label, its icon before it', () => {
      renderThemed(
        <FabMenu data-testid="menu" label="Create" aria-label="Unused">
          {actions}
        </FabMenu>
      )
      expect(hostProps('menu')['aria-label']).toBeUndefined()
      expect(painted('menu')).toMatchObject({ borderRadius: 9999 })
      expect(painted('menu')).not.toHaveProperty('width')
    })

    it('is its owner when it is given isOpen, and can start open', () => {
      renderThemed(
        <>
          <FabMenu data-testid="menu" isOpen={false}>
            {actions}
          </FabMenu>
          <FabMenu data-testid="open" defaultOpen>
            {actions}
          </FabMenu>
        </>
      )
      act(() => call('menu', 'onPress', {}))
      expect(hostProps('menu')['aria-expanded']).toBe(false)
      expect(hostProps('open')['aria-expanded']).toBe(true)
    })
  })

  describe('the actions', () => {
    it('are the children of fragments, however nested, and no text', () => {
      renderThemed(
        <FabMenu data-testid="menu">
          text
          <>
            <FabMenuItem key="a" data-testid="a">
              A
            </FabMenuItem>
            <>
              <FabMenuItem key="b" data-testid="b">
                B
              </FabMenuItem>
            </>
          </>
        </FabMenu>
      )
      expect(hostProps('a')).toBeDefined()
      expect(hostProps('b')).toBeDefined()
      expect(document.body.textContent).not.toContain('text')
    })

    it('are secondary extended fabs of the trigger size, or the color given', () => {
      renderThemed(
        <FabMenu data-testid="menu" size="lg">
          <FabMenuItem data-testid="copy" icon={<span data-testid="icon" />}>
            Copy
          </FabMenuItem>
          <FabMenuItem data-testid="delete" color="error">
            Delete
          </FabMenuItem>
        </FabMenu>
      )
      expect(painted('copy')).toMatchObject({
        backgroundColor: secondary.main,
        height: 48,
        borderRadius: 9999,
      })
      expect(document.querySelector('[data-testid="icon"]')).not.toBeNull()
      expect(painted('delete').backgroundColor).toBe(error.main)
    })

    it('run their handler and close the menu, with a handler or not', () => {
      const onClick = vi.fn()
      renderThemed(
        <FabMenu data-testid="menu" defaultOpen>
          <FabMenuItem data-testid="copy" onClick={onClick}>
            Copy
          </FabMenuItem>
          <FabMenuItem data-testid="share">Share</FabMenuItem>
        </FabMenu>
      )
      act(() => call('copy', 'onPress', {}))
      expect(onClick).toHaveBeenCalledOnce()
      expect(hostProps('menu')['aria-expanded']).toBe(false)
      act(() => call('menu', 'onPress', {}))
      act(() => call('share', 'onPress', {}))
      expect(hostProps('menu')['aria-expanded']).toBe(false)
    })

    it('must be in a menu', () => {
      const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
      expect(() => renderThemed(<FabMenuItem>Lost</FabMenuItem>)).toThrow(
        'A FabMenuItem must be inside a FabMenu.'
      )
      quiet.mockRestore()
    })
  })

  describe('the layout', () => {
    it('is a column above the trigger along its end edge, by default', () => {
      renderThemed(<FabMenu data-testid="menu">{actions}</FabMenu>)
      expect(painted(list())).toMatchObject({
        position: 'absolute',
        flexDirection: 'column',
        bottom: '100%',
        marginBottom: space(1),
        end: 0,
        alignItems: 'flex-end',
        gap: space(1),
      })
    })

    it('goes down along its start edge, or as a row beside the trigger, when it is told', () => {
      const { unmount } = renderThemed(
        <FabMenu data-testid="menu" direction="down" align="start">
          {actions}
        </FabMenu>
      )
      expect(painted(list())).toMatchObject({ top: '100%', start: 0, alignItems: 'flex-start' })
      unmount()
      renderThemed(
        <>
          <FabMenu direction="left">{actions}</FabMenu>
          <FabMenu direction="right">{actions}</FabMenu>
        </>
      )
      const [left, right] = hostsOf('View')
        .filter((props) => 'onLayout' in props)
        .slice(-2)
      expect(painted(left)).toMatchObject({ flexDirection: 'row', end: '100%', top: 0 })
      expect(painted(right)).toMatchObject({ start: '100%', marginStart: space(1) })
    })

    it('goes toward the side of the window with more room as it opens, and on a change', () => {
      renderThemed(<FabMenu data-testid="menu">{actions}</FabMenu>)
      // In the left half of the window: its start edge, no wider than the room to the right.
      placeTrigger(20)
      act(() => call('menu', 'onPress', {}))
      expect(painted(list())).toMatchObject({ start: 0, maxWidth: 400 - 20 - space(2) })
      // The window changes: in its right half now, the end edge.
      placeTrigger(340)
      act(() => (Dimensions.addEventListener as ReturnType<typeof vi.fn>).mock.calls.at(-1)?.[1]())
      expect(painted(list())).toMatchObject({ end: 0, maxWidth: 380 - space(2) })
      // The same place again changes nothing.
      act(() => (Dimensions.addEventListener as ReturnType<typeof vi.fn>).mock.calls.at(-1)?.[1]())
      expect(painted(list())).toMatchObject({ end: 0 })
      // Closed, it keeps where it was, so its actions leave from there.
      act(() => call('menu', 'onPress', {}))
      expect(painted(list())).toMatchObject({ end: 0, maxWidth: 380 - space(2) })
      // Opened again, it is measured again.
      placeTrigger(20)
      act(() => call('menu', 'onPress', {}))
      expect(painted(list())).toMatchObject({ start: 0, maxWidth: 400 - 20 - space(2) })
    })

    it('takes a new direction as it is asked while closed, and measures it while open', () => {
      const menu = (direction: 'up' | 'down') => (
        <ThemeProvider theme={darkTheme}>
          <FabMenu data-testid="menu" direction={direction}>
            {actions}
          </FabMenu>
        </ThemeProvider>
      )
      const { rerender } = render(menu('up'))
      placeTrigger(20)
      act(() => call('menu', 'onPress', {}))
      act(() => call('menu', 'onPress', {}))
      expect(painted(list())).toMatchObject({ bottom: '100%', maxWidth: 400 - 20 - space(2) })
      rerender(menu('down'))
      expect(painted(list())).toMatchObject({ top: '100%' })
      expect(painted(list())).not.toHaveProperty('maxWidth')
      act(() => call('menu', 'onPress', {}))
      rerender(menu('up'))
      expect(painted(list())).toMatchObject({ bottom: '100%', maxWidth: 400 - 20 - space(2) })
    })

    it('keeps the align of the theme, and an own prop wins', () => {
      const themes = defineThemes(
        { light: darkTheme },
        {
          FabMenu: {
            defaultProps: { direction: 'down', align: 'start', color: 'secondary', size: 'sm' },
          },
        }
      )
      renderThemed(
        <FabMenu data-testid="menu" align="end">
          {actions}
        </FabMenu>,
        themes.light
      )
      expect(painted(list())).toMatchObject({ top: '100%', end: 0 })
      expect(painted('menu')).toMatchObject({ backgroundColor: secondary.main, height: 32 })
    })

    it('makes a row too wide for the room beside the trigger a column', () => {
      renderThemed(
        <FabMenu data-testid="menu" direction="left">
          {actions}
        </FabMenu>
      )
      // The row, measured while drawn as one: 300 wide, more than the 20 - 16 to the trigger's left.
      act(() => call(list(), 'onLayout', { nativeEvent: { layout: { width: 300, height: 40 } } }))
      placeTrigger(20)
      act(() => call('menu', 'onPress', {}))
      expect(painted(list())).toMatchObject({ flexDirection: 'column', bottom: '100%' })
      // Drawn as a column, its width is not the row's.
      act(() => call(list(), 'onLayout', { nativeEvent: { layout: { width: 100, height: 80 } } }))
      expect(painted(list())).toMatchObject({ flexDirection: 'column' })
    })

    it('reads each property in the direction of the page, where the room differs by it', () => {
      resetForTests()
      configure({ plugins: [rtl()] })
      const menu = (direction: 'ltr' | 'rtl') => (
        <ThemeProvider theme={darkTheme}>
          <Direction dir={direction}>
            <FabMenu data-testid="menu" direction="right">
              {actions}
            </FabMenu>
          </Direction>
        </ThemeProvider>
      )
      const { rerender } = render(menu('ltr'))
      act(() => call(list(), 'onLayout', { nativeEvent: { layout: { width: 300, height: 40 } } }))
      // At the window's left: a row fits to its right (left to right), not to its left.
      placeTrigger(20)
      act(() => call('menu', 'onPress', {}))
      expect(painted(list())).toMatchObject({ flexDirection: 'row', start: '100%' })
      rerender(menu('rtl'))
      expect(painted(list())).toMatchObject({ flexDirection: 'column', bottom: '100%' })
    })
  })

  it('puts the style props, style and slots on the root and the list, the attributes on the trigger', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, list: { opacity: 0.25 } })
    renderThemed(
      <FabMenu
        data-testid="menu"
        color="secondary"
        m={2}
        style={sheet.own}
        slotProps={{ root: { 'data-testid': 'root' }, list: { style: sheet.list } }}
      >
        {actions}
      </FabMenu>
    )
    expect(painted('root')).toMatchObject({ position: 'relative', opacity: 0.5, margin: space(2) })
    expect(painted(list()).opacity).toBe(0.25)
    expect(painted('menu').backgroundColor).toBe(secondary.main)
  })
})
