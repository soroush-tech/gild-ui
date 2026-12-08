import { act, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { installPopover } from '@gild-ui/shared/dom/installPopover'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { StyleSheet } from '..'
import { Pressable } from '../Pressable'
import { ThemeProvider } from '../ThemeProvider'
import { Drawer, DrawerToggle, type DrawerProps, type DrawerToggleProps } from '.'

/** Renders under a theme (the dark one), which a `rerender` keeps. */
const mount = (ui: ReactNode, theme = darkTheme) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={theme}>{children}</ThemeProvider>,
  })

const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms))

const ui = (props: Partial<DrawerProps> = {}, toggle: Partial<DrawerToggleProps> = {}) => (
  <>
    <DrawerToggle drawer="nav" data-testid="toggle" {...toggle}>
      Menu
    </DrawerToggle>
    <Drawer id="nav" data-testid="panel" {...props}>
      <Pressable data-testid="link" onClick={() => {}}>
        Home
      </Pressable>
    </Drawer>
  </>
)

/**
 * Whether the drawer is shown, once its move is over: the browser's popover state on the web; on a
 * phone, whether the view that slides it is there for the screen reader.
 */
const isShown = () => {
  tick(1000)
  return platform.select({
    web: () => screen.getByTestId('panel').hasAttribute('data-popover-open'),
    native: () => platform.mover('panel').props['aria-hidden'] !== true,
  })()
}

/** A press of the toggle, and the move it starts. */
const press = (testId = 'toggle') => {
  platform.press(testId)
  tick(0)
}

/** The drawer is dismissed by a press outside: the browser's light dismiss, a phone's backdrop. */
const dismiss = () =>
  platform.select({
    web: () => act(() => screen.getByTestId('panel').hidePopover()),
    native: () => overlay.pressBackdrop(),
  })()

let uninstall = () => {}
beforeEach(() => {
  vi.useFakeTimers()
  uninstall = installPopover()
})
afterEach(() => {
  uninstall()
  vi.useRealTimers()
  document.body.style.overflow = ''
})

describe('Drawer', () => {
  it('is shown and hidden by its toggle, and tells a hide by it as a dismissal', () => {
    const onClose = vi.fn()
    mount(ui({ onClose }))
    expect(isShown()).toBe(false)
    press()
    expect(isShown()).toBe(true)
    press()
    expect(isShown()).toBe(false)
    expect(onClose).toHaveBeenCalledWith(expect.anything(), 'dismiss')
  })

  it("takes a toggle that only shows, or only hides, and the toggle's own `onClick`", () => {
    const onClick = vi.fn()
    mount(
      <>
        {ui({}, { action: 'show', onClick })}
        <DrawerToggle drawer="nav" action="hide" data-testid="hide">
          Close
        </DrawerToggle>
      </>
    )
    press()
    press()
    expect(isShown()).toBe(true)
    expect(onClick).toHaveBeenCalledTimes(2)
    press('hide')
    press('hide')
    expect(isShown()).toBe(false)
  })

  it('closes on Escape (the back button on a phone) and on a press outside, telling why', () => {
    const onClose = vi.fn()
    mount(ui({ onClose }))
    press()
    overlay.escape()
    expect(isShown()).toBe(false)
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'escapeKey')
    press()
    dismiss()
    expect(isShown()).toBe(false)
    expect(onClose).toHaveBeenLastCalledWith(expect.anything(), 'dismiss')
  })

  it('follows `isOpen`, with no `onClose` to tell', () => {
    const { rerender } = mount(ui({ isOpen: true }))
    expect(isShown()).toBe(true)
    rerender(ui({ isOpen: false }))
    expect(isShown()).toBe(false)
    rerender(ui({ isOpen: true }))
    rerender(ui({ isOpen: true }))
    dismiss()
    expect(isShown()).toBe(false)
    // Left to its toggles again, it stays as it is.
    rerender(ui())
    expect(isShown()).toBe(false)
  })

  it('locks the scroll of the page while shown, on the web, unless told not to', () => {
    const { rerender } = mount(ui({ isOpen: true }))
    expect(document.body.style.overflow).toBe(platform.select({ web: 'hidden', native: '' }))
    rerender(ui({ isOpen: true, shouldLockScroll: false }))
    expect(document.body.style.overflow).toBe('')
  })

  it('is pinned to its edge, along the whole of it', () => {
    const { rerender } = mount(ui())
    expect(platform.painted('panel')).toMatchObject({
      height: '100%',
      ...platform.select({ web: { position: 'fixed', top: 0, left: 0 }, native: {} }),
    })
    rerender(ui({ anchor: 'bottom', hasBackdrop: false }))
    expect(platform.painted('panel')).toMatchObject(
      platform.select({ web: { position: 'fixed', bottom: 0, left: 0 }, native: { width: '100%' } })
    )
    press()
    dismiss()
    expect(isShown()).toBe(false)
  })

  it('stays closed where the browser has no Popover API, on the web', () => {
    uninstall()
    const showPopover = HTMLElement.prototype.showPopover
    Reflect.deleteProperty(HTMLElement.prototype, 'showPopover')
    try {
      mount(ui({ isOpen: true }))
      expect(screen.getByTestId('panel').hasAttribute('data-popover-open')).toBe(false)
    } finally {
      if (showPopover) HTMLElement.prototype.showPopover = showPopover
    }
  })

  it('takes `style`, the aria attributes and the looks of theme.components.Drawer', () => {
    const { wide } = StyleSheet.create({ wide: { minWidth: 200 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { Drawer: { styleOverrides: { root: { opacity: 0.5 } } } }
    )
    mount(ui({ style: wide, 'aria-label': 'Navigation' } as Partial<DrawerProps>), themes.dark)
    expect(platform.painted('panel')).toMatchObject({ minWidth: 200, opacity: 0.5 })
    expect(platform.hostProps('panel')['aria-label']).toBe('Navigation')
  })
})
