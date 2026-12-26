import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { PortalHost } from '../Portal'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Drawer, DrawerToggle, type DrawerProps } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) => {
  const result = render(
    <ThemeProvider theme={theme}>
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>
  )
  return {
    rerender: (next: React.ReactNode) =>
      result.rerender(
        <ThemeProvider theme={theme}>
          <PortalHost>{next}</PortalHost>
        </ThemeProvider>
      ),
  }
}

const drawer = (props: Partial<DrawerProps> = {}) => (
  <Drawer id="nav" data-testid="panel" {...props}>
    {null}
  </Drawer>
)

/** The press outside the panel, while it is open. */
const backdrop = () => hostsOf('Pressable').findLast((props) => props['aria-hidden'] === true)
/** Whether it is open: its focus trap, rendered last, says the rest of the screen is behind it. */
const isShown = () =>
  hostsOf('View').findLast((props) => 'aria-modal' in props)!['aria-modal'] === true
/** The layer the drawer is drawn in: the first view of the host's layer. */
const layer = () =>
  hostsOf('View').findLast((props) => painted(props).zIndex === darkTheme.zOrder.drawer)!

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('Drawer', () => {
  it('is drawn over the screens, closed, with its panel and its content in the tree', () => {
    renderThemed(drawer())
    expect(hostProps('panel')).toMatchObject({ id: 'nav' })
    expect(isShown()).toBe(false)
    expect(backdrop()).toBeUndefined()
    expect(painted(layer())).toMatchObject({
      position: 'absolute',
      pointerEvents: 'box-none',
      flexDirection: 'row',
      justifyContent: 'flex-start',
    })
  })

  it.each([
    ['left', 'row', 'flex-start', { height: '100%' }, [{ translateX: -400 }]],
    ['right', 'row', 'flex-end', { height: '100%' }, [{ translateX: 400 }]],
    ['top', 'column', 'flex-start', { width: '100%' }, [{ translateY: -800 }]],
    ['bottom', 'column', 'flex-end', { width: '100%' }, [{ translateY: 800 }]],
  ] as const)(
    'sits at its %s edge and leaves the window by it',
    (anchor, direction, justify, size, out) => {
      renderThemed(drawer({ anchor }))
      expect(painted(layer())).toMatchObject({ flexDirection: direction, justifyContent: justify })
      expect(painted('panel')).toMatchObject(size)
      const slide = hostsOf('View').findLast((props) => Array.isArray(painted(props).transform))!
      expect(painted(slide).transform).toEqual(out)
    }
  )

  it('draws its surface with Paper at the elevation, and takes a style, its attributes and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Drawer: { styleOverrides: { root: { margin: 4 } } } }
    )
    renderThemed(
      drawer({
        elevation: 4,
        style: sheet.own,
        'aria-label': 'Navigation',
      } as Partial<DrawerProps>),
      themes.light
    )
    expect(painted('panel')).toMatchObject({ opacity: 0.5, margin: 4 })
    expect(hostProps('panel')['aria-label']).toBe('Navigation')
    const paper = hostsOf('View').findLast((props) => painted(props).elevation === 4)
    expect(paper).toBeDefined()
    // The Paper draws the shadow, so it does not clip (iOS would draw none); a view inside it cuts the
    // content off to its corners.
    expect(painted(paper!)).toMatchObject({ shadowColor: darkTheme.shadow.color })
    expect(painted(paper!).overflow).toBeUndefined()
    const clip = hostsOf('View').findLast((props) => painted(props).overflow === 'hidden')!
    expect(painted(clip)).toMatchObject({
      flexGrow: 1,
      borderRadius: painted(paper!).borderRadius,
    })
  })

  it('opens and closes from isOpen without reporting its own close', () => {
    const onClose = vi.fn()
    const { rerender } = renderThemed(drawer({ isOpen: true, onClose }))
    expect(isShown()).toBe(true)
    rerender(drawer({ isOpen: false, onClose }))
    expect(isShown()).toBe(false)
    expect(onClose).not.toHaveBeenCalled()
    // Left uncontrolled, it keeps the state it has.
    rerender(drawer({ isOpen: true }))
    rerender(drawer())
    expect(isShown()).toBe(true)
  })

  it('opens and closes from its toggle, telling a close by it a dismissal', () => {
    const onClose = vi.fn()
    const onClick = vi.fn()
    renderThemed(
      <>
        <DrawerToggle drawer="nav" data-testid="toggle" onClick={onClick}>
          Menu
        </DrawerToggle>
        <DrawerToggle drawer="nav" action="show" data-testid="show">
          Open
        </DrawerToggle>
        <DrawerToggle drawer="nav" action="hide" data-testid="hide">
          Close
        </DrawerToggle>
        <DrawerToggle drawer="other" data-testid="none">
          Nothing
        </DrawerToggle>
        {drawer({ onClose })}
      </>
    )
    act(() => call('toggle', 'onPress', { type: 'press' }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(isShown()).toBe(true)
    act(() => call('show', 'onPress', {}))
    expect(isShown()).toBe(true)
    act(() => call('toggle', 'onPress', { type: 'press' }))
    expect(isShown()).toBe(false)
    expect(onClose).toHaveBeenLastCalledWith({ type: 'press' }, 'dismiss')
    act(() => call('hide', 'onPress', {}))
    expect(onClose).toHaveBeenCalledOnce()
    act(() => call('show', 'onPress', {}))
    act(() => call('hide', 'onPress', { type: 'hide' }))
    expect(onClose).toHaveBeenLastCalledWith({ type: 'hide' }, 'dismiss')
    act(() => call('none', 'onPress', {}))
    expect(isShown()).toBe(false)
  })

  it('closes on a press outside it, dimmed by default and clear without a backdrop', () => {
    const onClose = vi.fn()
    const { rerender } = renderThemed(drawer({ isOpen: true, onClose }))
    expect(painted(backdrop()!)).toMatchObject({ backgroundColor: darkTheme.background.backdrop })
    act(() => call(backdrop()!, 'onPress', { type: 'press' }))
    expect(onClose).toHaveBeenCalledWith({ type: 'press' }, 'dismiss')
    expect(isShown()).toBe(false)
    rerender(drawer({ isOpen: true, hasBackdrop: false }))
    rerender(drawer({ isOpen: false, hasBackdrop: false }))
    rerender(drawer({ isOpen: true, hasBackdrop: false }))
    expect(painted(backdrop()!)).toMatchObject({ backgroundColor: 'transparent' })
  })

  it('keeps the screen reader inside while open', () => {
    renderThemed(drawer({ isOpen: true }))
    const trap = hostsOf('View').findLast((props) => 'aria-modal' in props)!
    expect(trap['aria-modal']).toBe(true)
  })

  it('forgets its toggle when it unmounts', () => {
    const { rerender } = renderThemed(
      <>
        <DrawerToggle drawer="nav" data-testid="toggle">
          Menu
        </DrawerToggle>
        {drawer()}
      </>
    )
    rerender(
      <DrawerToggle drawer="nav" data-testid="toggle">
        Menu
      </DrawerToggle>
    )
    expect(() => act(() => call('toggle', 'onPress', {}))).not.toThrow()
  })
})
